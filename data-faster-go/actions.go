package main

import (
	"bytes"
	"context"
	"crypto/rand"
	"encoding/json"
	"errors"
	"log"
	"net"
	"net/http"
	"strings"
	"sync"
	"time"
	"unicode"
	"unicode/utf8"

	"github.com/starfederation/datastar-go/datastar"
	"golang.org/x/crypto/bcrypt"
	"remix-revolt/data-faster-go/sql/zz"
	"zombiezen.com/go/sqlite"
)

type result struct {
	Name        string `json:"name"`
	Slug        string `json:"slug"`
	Image       string `json:"image_url"`
	Description string `json:"description"`
	Price       string `json:"price"`
	Subcategory string `json:"subcategory_slug"`
	Subtitle    string `json:"-"`
	Link        string `json:"href"`
}

type searchFragment struct {
	raw          []byte
	brotli, zstd func() ([]byte, error)
}

// fragmentResponse captures a finite Datastar event before HTTP encoding.
type fragmentResponse struct {
	bytes.Buffer
	header http.Header
}

func (f *fragmentResponse) Header() http.Header { return f.header }
func (f *fragmentResponse) WriteHeader(int)     {}
func (f *fragmentResponse) Flush()              {}

func (s *store) search(w http.ResponseWriter, r *http.Request) {
	input := struct {
		Q string `json:"q"`
	}{Q: r.URL.Query().Get("q")}
	live := r.Header.Get("Datastar-Request") == "true"
	if live {
		signalRequest := r
		if r.Method == http.MethodHead {
			signalRequest = r.Clone(r.Context())
			signalRequest.Method = http.MethodGet
		}
		if err := datastar.ReadSignals(signalRequest, &input); err != nil {
			http.Error(w, "Invalid search", 400)
			return
		}
	}
	query := strings.TrimSpace(input.Q)
	if len(query) > 256 {
		http.Error(w, "Search term too long", 400)
		return
	}
	w.Header().Add("Vary", "Datastar-Request")
	coding, ok := selectCoding(w, r, "zstd")
	if !ok {
		return
	}
	if live {
		fragment, hit := s.searchFragments.Get(query)
		if !hit {
			rows, err := s.searchCatalog(r.Context(), query)
			if err != nil {
				fail(w, r, err)
				return
			}
			patch := fragmentResponse{header: make(http.Header)}
			// Store the complete one-event response, including the SDK's SSE framing.
			if err := datastar.NewSSE(&patch, r).PatchElementTempl(searchResults(query, rows)); err != nil {
				fail(w, r, err)
				return
			}
			raw := patch.Bytes()
			fragment = searchFragment{
				raw:    raw,
				brotli: sync.OnceValues(func() ([]byte, error) { return s.codecs.encode("br", raw) }),
				zstd:   sync.OnceValues(func() ([]byte, error) { return s.codecs.encode("zstd", raw) }),
			}
			s.searchFragments.Add(query, fragment)
		}
		w.Header().Set("Content-Type", "text/event-stream")
		w.Header().Set("Cache-Control", "private, max-age=15")
		data := fragment.raw
		var err error
		switch coding {
		case "br":
			data, err = fragment.brotli()
		case "zstd":
			data, err = fragment.zstd()
		}
		if err != nil {
			fail(w, r, err)
			return
		}
		if err := writeRepresentation(w, r, coding, data); err != nil {
			log.Print(err)
		}
		return
	}
	results, err := s.searchCatalog(r.Context(), query)
	if err != nil {
		fail(w, r, err)
		return
	}
	w.Header().Set("Content-Type", "application/json")
	w.Header().Set("Cache-Control", "no-store")
	raw, err := json.Marshal(results)
	if err != nil {
		fail(w, r, err)
		return
	}
	if err := s.codecs.write(w, r, coding, append(raw, '\n')); err != nil {
		log.Print(err)
	}
}

func (s *store) searchCatalog(ctx context.Context, query string) ([]result, error) {
	if query == "" {
		return []result{}, nil
	}

	results := []result{}
	err := s.readTX(ctx, func(tx *sqlite.Conn) error {
		var rows []zz.SearchWordsRes
		if utf8.RuneCountInString(query) <= 2 {
			pattern := strings.NewReplacer(`\`, `\\`, "%", `\%`, "_", `\_`).Replace(query) + "%"
			found, err := zz.OnceSearchPrefix(tx, pattern)
			if err != nil {
				return err
			}
			for _, v := range found {
				rows = append(rows, zz.SearchWordsRes(v))
			}
		} else {
			terms := strings.FieldsFunc(query, func(r rune) bool { return !unicode.IsLetter(r) && !unicode.IsNumber(r) })
			if len(terms) == 0 {
				return nil
			}
			for i, t := range terms {
				terms[i] = `"` + t + `"*`
			}
			var err error
			rows, err = zz.OnceSearchWords(tx, strings.Join(terms, " AND "))
			if err != nil {
				return err
			}
		}
		for _, v := range rows {
			results = append(results, result{Name: v.Name, Slug: v.Slug, Image: s.images.path(v.Image, 40), Description: v.Description, Subtitle: s.categories[v.CategorySlug].name, Price: money(v.Cents)[1:], Subcategory: v.SubcategorySlug, Link: path("products", v.CategorySlug, v.SubcategorySlug, v.Slug)})
		}
		return nil
	})
	if err != nil {
		return nil, err
	}

	return results, nil
}

func (s *store) cart(w http.ResponseWriter, r *http.Request) {
	token := session(r)
	if token == "" {
		token = rand.Text()
		setSession(w, r, token)
	}
	slug, action := r.PathValue("slug"), r.PathValue("action")
	p := page{}
	err := s.writeTX(r.Context(), func(tx *sqlite.Conn) error {
		user, err := sessionUser(tx, token)
		if err != nil {
			return err
		}
		p.User = user
		key := cartKey(token, user)
		switch action {
		case "add":
			rows, err := zz.OnceFindProduct(tx, slug)
			if err != nil {
				return err
			}
			if len(rows) == 0 {
				return missing
			}
			if err := zz.OnceAddItem(tx, zz.AddItemParams{Token: key, Slug: slug}); err != nil {
				return err
			}
		case "increase", "decrease":
			delta := int64(1)
			if action == "decrease" {
				delta = -1
			}
			if err := zz.OnceAdjustItem(tx, zz.AdjustItemParams{Token: key, Slug: slug, Delta: delta}); err != nil {
				return err
			}
			if err := zz.OnceDeleteEmptyItem(tx, zz.DeleteEmptyItemParams{Token: key, Slug: slug}); err != nil {
				return err
			}
		case "remove":
			if err := zz.OnceRemoveItem(tx, zz.RemoveItemParams{Token: key, Slug: slug}); err != nil {
				return err
			}
		default:
			return missing
		}
		return s.loadCart(tx, key, &p)
	})
	if err != nil {
		fail(w, r, err)
		return
	}
	s.orderRevision.Add(1)
	if r.Header.Get("Datastar-Request") != "true" {
		http.Redirect(w, r, "/order", 303)
		return
	}
	stream := datastar.NewSSE(w, r)
	stream.PatchElementTempl(orderLink(p.Count))
	if action != "add" {
		stream.PatchElementTempl(cartContents(p))
	} else {
		stream.PatchElementTempl(cartStatus())
	}
}

var tooManyAttempts = errors.New("Too many attempts. Try again later.")

func (s *store) allowAuth(r *http.Request, action string) error {
	address, _, err := net.SplitHostPort(r.RemoteAddr)
	if err != nil {
		return err
	}
	limit := int64(5)
	if action == "register" {
		limit = 1
	}
	now := time.Now()
	return s.writeTX(r.Context(), func(tx *sqlite.Conn) error {
		if err := zz.OnceExpireAttempts(tx, now.Add(-15*time.Minute)); err != nil {
			return err
		}
		count, err := zz.OnceCountAttempts(tx, zz.CountAttemptsParams{Address: address, Action: action})
		if err != nil {
			return err
		}
		if count >= limit {
			return tooManyAttempts
		}
		return zz.OnceRecordAttempt(tx, zz.RecordAttemptParams{Address: address, Action: action, AttemptedAt: now})
	})
}

var credentials = errors.New("Invalid username or password")

func (s *store) auth(w http.ResponseWriter, r *http.Request) {
	action := r.PathValue("action")
	token := session(r)
	if action == "logout" {
		err := s.writeTX(r.Context(), func(tx *sqlite.Conn) error {
			if err := zz.OnceClearSessionCart(tx, token); err != nil {
				return err
			}
			return zz.OnceEndSession(tx, token)
		})
		if err != nil {
			fail(w, r, err)
			return
		}
		setSession(w, r, "")
		http.Redirect(w, r, "/", 303)
		return
	}
	if action != "register" && action != "login" {
		http.NotFound(w, r)
		return
	}
	r.Body = http.MaxBytesReader(w, r.Body, 4096)
	if err := r.ParseForm(); err != nil {
		http.Error(w, "Invalid form", 400)
		return
	}
	username, password := strings.TrimSpace(r.PostForm.Get("username")), r.PostForm.Get("password")
	if username == "" || len(username) > 100 || len(password) == 0 || len(password) > 72 {
		http.Error(w, "Enter a username (1–100 bytes) and password (1–72 bytes)", 400)
		return
	}
	if err := s.allowAuth(r, action); err != nil {
		if errors.Is(err, tooManyAttempts) {
			http.Error(w, err.Error(), http.StatusTooManyRequests)
		} else {
			fail(w, r, err)
		}
		return
	}
	var hash []byte
	var err error
	if action == "register" {
		hash, err = bcrypt.GenerateFromPassword([]byte(password), bcrypt.DefaultCost)
	} else {
		err = s.readTX(r.Context(), func(tx *sqlite.Conn) error {
			rows, e := zz.OnceFindAccount(tx, username)
			if e != nil {
				return e
			}
			if len(rows) == 0 {
				return credentials
			}
			hash = []byte(rows[0])
			return nil
		})
		if err == nil && bcrypt.CompareHashAndPassword(hash, []byte(password)) != nil {
			err = credentials
		}
	}
	if errors.Is(err, credentials) {
		http.Error(w, err.Error(), 401)
		return
	}
	if err != nil {
		fail(w, r, err)
		return
	}
	fresh := rand.Text()
	err = s.writeTX(r.Context(), func(tx *sqlite.Conn) error {
		if action == "register" {
			if err := zz.OnceCreateAccount(tx, &zz.AccountModel{Username: username, Hash: string(hash)}); err != nil {
				return err
			}
		}
		if err := zz.OnceCreateSession(tx, &zz.SessionModel{Token: fresh, Username: username}); err != nil {
			return err
		}
		if err := zz.OnceMoveCart(tx, zz.MoveCartParams{OldToken: token, NewToken: cartKey(fresh, username)}); err != nil {
			return err
		}
		if err := zz.OnceEnsureWishlist(tx, username); err != nil {
			return err
		}
		if err := zz.OnceClearSessionCart(tx, token); err != nil {
			return err
		}
		return zz.OnceEndSession(tx, token)
	})
	if sqlite.ErrCode(err) == sqlite.ResultConstraintPrimaryKey {
		http.Error(w, "Username already in use", 409)
		return
	}
	if err != nil {
		fail(w, r, err)
		return
	}
	s.orderRevision.Add(1)
	setSession(w, r, fresh)
	destination := "/order"
	switch r.PostForm.Get("returnTo") {
	case "/wishlist", "/order-history":
		destination = r.PostForm.Get("returnTo")
	}
	http.Redirect(w, r, destination, http.StatusSeeOther)
}
