package main

import (
	"crypto/rand"
	"errors"
	"log"
	"net/http"
	"net/url"
	"strconv"
	"time"

	"github.com/starfederation/datastar-go/datastar"
	"remix-revolt/data-faster-go/sql/zz"
	"zombiezen.com/go/sqlite"
)

type orderGroup struct {
	ID, Total int64
	Number    string
	Date      time.Time
	Items     []zz.OrderHistoryRes
}

type orderHistory struct {
	Groups            []orderGroup
	Size, Page, Pages int64
}

func sessionUser(tx *sqlite.Conn, token string) (string, error) {
	users, err := zz.OnceSessionUser(tx, token)
	if err != nil || len(users) == 0 {
		return "", err
	}
	return users[0], nil
}

func cartKey(token, user string) string {
	if user != "" {
		return "account:" + user
	}
	return token
}

func (s *store) loadOrderHistory(tx *sqlite.Conn, user string, query url.Values, history *orderHistory) error {
	size, _ := strconv.ParseInt(query.Get("size"), 10, 64)
	if size != 10 && size != 15 {
		size = 5
	}
	count, err := zz.OnceCountUserOrders(tx, user)
	if err != nil {
		return err
	}
	number, _ := strconv.ParseInt(query.Get("page"), 10, 64)
	history.Size = size
	history.Pages = max(1, (count+size-1)/size)
	history.Page = max(1, min(history.Pages, number))
	rows, err := zz.OnceOrderHistory(tx, zz.OrderHistoryParams{Username: user, Limit: size, Offset: (history.Page - 1) * size})
	if err != nil {
		return err
	}
	for _, row := range rows {
		n := len(history.Groups)
		if n == 0 || history.Groups[n-1].ID != row.OrderId {
			history.Groups = append(history.Groups, orderGroup{ID: row.OrderId, Total: row.TotalCents, Number: row.PoNumber, Date: row.CreatedAt})
			n++
		}
		row.Image = s.images.path(row.Image, 48)
		group := &history.Groups[n-1]
		group.Items = append(group.Items, row)
	}
	return nil
}

var emptyOrder = errors.New("cart is empty")

func (s *store) placeOrder(w http.ResponseWriter, r *http.Request) {
	token := session(r)
	now := time.Now().UTC()
	number := "PO-" + now.Format("20060102") + "-" + rand.Text()
	p := page{}
	err := s.writeTX(r.Context(), func(tx *sqlite.Conn) error {
		user, err := sessionUser(tx, token)
		if err != nil {
			return err
		}
		if user == "" {
			return credentials
		}
		key := cartKey(token, user)
		p.User = user
		if err := s.loadCart(tx, key, &p); err != nil {
			return err
		}
		if len(p.Cart) == 0 {
			return emptyOrder
		}
		id, err := zz.OnceNewOrder(tx, zz.NewOrderParams{Username: user, PoNumber: number, CreatedAt: now, TotalCents: p.Total})
		if err != nil {
			return err
		}
		if err := zz.OnceSnapshotOrderItems(tx, zz.SnapshotOrderItemsParams{OrderId: id, Token: key}); err != nil {
			return err
		}
		return zz.OnceClearSessionCart(tx, key)
	})
	if errors.Is(err, credentials) {
		http.Error(w, "Sign in to place an order.", http.StatusUnauthorized)
		return
	}
	if errors.Is(err, emptyOrder) {
		http.Error(w, "Your cart is empty.", http.StatusConflict)
		return
	}
	if err != nil {
		fail(w, r, err)
		return
	}
	s.orderRevision.Add(1)
	if r.Header.Get("Datastar-Request") == "true" {
		stream := datastar.NewSSE(w, r)
		if err := stream.PatchElementTempl(orderLink(0)); err != nil {
			log.Print(err)
			return
		}
		if err := stream.PatchElementTempl(cartContents(page{User: p.User})); err != nil {
			log.Print(err)
			return
		}
		if err := stream.PatchElementTempl(orderPlaced(number)); err != nil {
			log.Print(err)
		}
		return
	}
	http.Redirect(w, r, "/order-history", http.StatusSeeOther)
}

func orderStreamAction(p page) string {
	query := url.Values{"view": {p.Kind}}
	if p.Kind == "history" {
		query.Set("page", strconv.FormatInt(p.History.Page, 10))
		query.Set("size", strconv.FormatInt(p.History.Size, 10))
	}
	return "@get(" + strconv.Quote("/order/updates?"+query.Encode()) + ")"
}

func (s *store) orderUpdates(w http.ResponseWriter, r *http.Request) {
	token := session(r)
	if token == "" {
		http.Error(w, "Sign in required", http.StatusUnauthorized)
		return
	}
	query := r.URL.Query()
	view := query.Get("view")
	stream := datastar.NewSSE(w, r, datastar.WithCompression())
	ticker := time.NewTicker(time.Second)
	defer ticker.Stop()
	var revision uint64
	var ready bool
	for {
		next := s.orderRevision.Load()
		if !ready || next != revision {
			p := page{}
			err := s.readTX(r.Context(), func(tx *sqlite.Conn) error {
				var err error
				p.User, err = sessionUser(tx, token)
				if err != nil || p.User == "" {
					return err
				}
				if err := s.loadCart(tx, cartKey(token, p.User), &p); err != nil {
					return err
				}
				if view == "history" {
					return s.loadOrderHistory(tx, p.User, query, &p.History)
				}
				return nil
			})
			if err != nil || p.User == "" {
				return
			}
			if err := stream.PatchElementTempl(orderLink(p.Count)); err != nil {
				return
			}
			switch view {
			case "order":
				err = stream.PatchElementTempl(cartContents(p))
			case "history":
				err = stream.PatchElementTempl(orderHistoryContents(p.History))
			}
			if err != nil {
				return
			}
			ready, revision = true, next
		}
		select {
		case <-r.Context().Done():
			return
		case <-ticker.C:
		}
	}
}
