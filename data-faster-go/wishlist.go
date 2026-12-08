package main

import (
	"encoding/json"
	"log"
	"net/http"
	"net/url"
	"slices"
	"strconv"
	"strings"
	"time"

	"github.com/starfederation/datastar-go/datastar"
	"remix-revolt/data-faster-go/sql/zz"
	"zombiezen.com/go/sqlite"
)

type wishlistItem struct {
	ID                             int64
	Slug, Name, Link, Image, Price string
}

type wishlistColumn struct {
	ID      int64
	Name    string
	Default bool
	Items   []wishlistItem
}

func (s *store) readWishlist(tx *sqlite.Conn, user string) ([]wishlistColumn, error) {
	lists, err := zz.OnceWishlistColumns(tx, user)
	if err != nil {
		return nil, err
	}
	items, err := zz.OnceWishlistProducts(tx, user)
	if err != nil {
		return nil, err
	}
	columns := make([]wishlistColumn, 0, len(lists))
	byID := make(map[int64]int, len(lists))
	for _, list := range lists {
		byID[list.Id] = len(columns)
		columns = append(columns, wishlistColumn{ID: list.Id, Name: list.Name, Default: list.IsDefault == 1})
	}
	for _, item := range items {
		if i, ok := byID[item.ListId]; ok {
			columns[i].Items = append(columns[i].Items, wishlistItem{
				ID: item.Id, Slug: item.Slug, Name: item.Name, Price: money(item.Cents),
				Image: s.images.path(item.Image, 48), Link: path("products", item.CategorySlug, item.SubcategorySlug, item.Slug),
			})
		}
	}
	return columns, nil
}

func (s *store) wishlistCommand(w http.ResponseWriter, r *http.Request) {
	r.Body = http.MaxBytesReader(w, r.Body, 4096)
	if err := r.ParseForm(); err != nil {
		http.Error(w, "Invalid form", 400)
		return
	}
	token := session(r)
	if token == "" {
		http.Error(w, "Sign in required", 401)
		return
	}
	var columns []wishlistColumn
	var saved bool
	var authorized bool
	action := r.PathValue("action")
	slug := r.PostForm.Get("productSlug")
	err := s.writeTX(r.Context(), func(tx *sqlite.Conn) error {
		users, err := zz.OnceSessionUser(tx, token)
		if err != nil || len(users) == 0 {
			return err
		}
		authorized = true
		user := users[0]
		if err := zz.OnceEnsureWishlist(tx, user); err != nil {
			return err
		}
		columns, err = s.readWishlist(tx, user)
		if err != nil {
			return err
		}
		id, idErr := strconv.ParseInt(r.PostForm.Get("listId"), 10, 64)
		list := slices.IndexFunc(columns, func(c wishlistColumn) bool { return c.ID == id })
		name := strings.TrimSpace(r.PostForm.Get("name"))
		validName := name != "" && len([]rune(name)) <= 80
		switch action {
		case "toggle", "remove":
			items, err := zz.OnceWishlistSaved(tx, zz.WishlistSavedParams{Username: user, Slug: slug})
			if err != nil {
				return err
			}
			if action == "remove" || len(items) > 0 {
				err = zz.OnceWishlistRemove(tx, zz.WishlistRemoveParams{Username: user, Slug: slug})
			} else {
				products, readErr := zz.OnceFindProduct(tx, slug)
				if readErr != nil {
					return readErr
				}
				if len(products) == 0 {
					return missing
				}
				saved = true
				err = zz.OnceWishlistSave(tx, zz.WishlistSaveParams{Username: user, Slug: slug})
			}
			if err != nil {
				return err
			}
		case "create":
			if !validName {
				return missing
			}
			if err := zz.OnceWishlistCreate(tx, zz.WishlistCreateParams{Username: user, Name: name}); err != nil {
				return err
			}
		case "rename":
			if idErr != nil || list < 0 || columns[list].Default || !validName {
				return missing
			}
			if err := zz.OnceWishlistRename(tx, zz.WishlistRenameParams{Id: id, Username: user, Name: name}); err != nil {
				return err
			}
		case "delete":
			if idErr != nil || list < 0 || columns[list].Default {
				return missing
			}
			destination := columns[0]
			for i, item := range append(destination.Items, columns[list].Items...) {
				if err := zz.OnceWishlistMove(tx, zz.WishlistMoveParams{Id: item.ID, Username: user, Target: destination.ID, Position: int64(i)}); err != nil {
					return err
				}
			}
			if err := zz.OnceWishlistDelete(tx, zz.WishlistDeleteParams{Id: id, Username: user}); err != nil {
				return err
			}
		case "move":
			target, targetErr := strconv.ParseInt(r.PostForm.Get("targetListId"), 10, 64)
			itemID, itemErr := strconv.ParseInt(r.PostForm.Get("itemId"), 10, 64)
			destination := slices.IndexFunc(columns, func(c wishlistColumn) bool { return c.ID == target })
			if targetErr != nil || itemErr != nil || destination < 0 {
				return missing
			}
			var item wishlistItem
			for _, column := range columns {
				if i := slices.IndexFunc(column.Items, func(i wishlistItem) bool { return i.ID == itemID }); i >= 0 {
					item = column.Items[i]
					break
				}
			}
			if item.ID == 0 {
				return missing
			}
			before, _ := strconv.ParseInt(r.PostForm.Get("before"), 10, 64)
			if before == item.ID {
				return nil
			}
			items := slices.DeleteFunc(columns[destination].Items, func(i wishlistItem) bool { return i.ID == itemID })
			at := slices.IndexFunc(items, func(i wishlistItem) bool { return i.ID == before })
			if at < 0 {
				at = len(items)
			}
			items = slices.Insert(items, at, item)
			for i, item := range items {
				if err := zz.OnceWishlistMove(tx, zz.WishlistMoveParams{Id: item.ID, Username: user, Target: target, Position: int64(i)}); err != nil {
					return err
				}
			}
		default:
			return missing
		}
		columns, err = s.readWishlist(tx, user)
		return err
	})
	if err != nil {
		fail(w, r, err)
		return
	}
	if !authorized {
		http.Error(w, "Sign in required", 401)
		return
	}
	s.wishlistRevision.Add(1)
	if r.Header.Get("Datastar-Request") != "true" {
		http.Redirect(w, r, "/wishlist", http.StatusSeeOther)
		return
	}
	stream := datastar.NewSSE(w, r)
	if action == "toggle" {
		err = stream.PatchElementTempl(wishlistToggle(slug, saved))
	} else {
		err = stream.PatchElementTempl(wishlistBoard(columns, "Wishlist updated."))
	}
	if err != nil {
		log.Print(err)
	}
}

func (s *store) wishlistUpdates(w http.ResponseWriter, r *http.Request) {
	token := session(r)
	if token == "" {
		http.Error(w, "Sign in required", 401)
		return
	}
	slug := r.URL.Query().Get("product")
	start := time.Now()
	stream := datastar.NewSSE(w, r, datastar.WithCompression())
	ticker := time.NewTicker(time.Second)
	defer ticker.Stop()
	var last []byte
	var revision uint64
	for {
		// Read after reconnect and after writes. The stream always sends the complete board.
		next := s.wishlistRevision.Load()
		if last == nil || next != revision {
			var columns []wishlistColumn
			var found, saved bool
			err := s.readTX(r.Context(), func(tx *sqlite.Conn) error {
				users, err := zz.OnceSessionUser(tx, token)
				if err != nil || len(users) == 0 {
					return err
				}
				found = true
				if slug != "" {
					rows, err := zz.OnceWishlistSaved(tx, zz.WishlistSavedParams{Username: users[0], Slug: slug})
					saved = len(rows) > 0
					return err
				}
				columns, err = s.readWishlist(tx, users[0])
				return err
			})
			if err != nil || !found {
				return
			}
			var state []byte
			if slug != "" {
				state = strconv.AppendBool(nil, saved)
			} else {
				state, err = json.Marshal(columns)
			}
			if err != nil {
				return
			}
			if string(last) != string(state) {
				if slug != "" {
					err = stream.PatchElementTempl(wishlistToggle(slug, saved))
				} else {
					err = stream.PatchElementTempl(wishlistBoard(columns, ""))
				}
				if err != nil {
					return
				}
				if last == nil {
					s.telemetry.observe(5, time.Since(start))
				}
				last = state
			}
			revision = next
		}
		select {
		case <-r.Context().Done():
			return
		case <-ticker.C:
		}
	}
}

func wishlistProductStream(slug string) string {
	return "@get(" + strconv.Quote("/wishlist/updates?product="+url.QueryEscape(slug)) + ")"
}
