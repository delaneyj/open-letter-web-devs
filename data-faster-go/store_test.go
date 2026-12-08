package main

import (
	"archive/zip"
	"context"
	"io"
	"net/http"
	"net/http/cookiejar"
	"net/http/httptest"
	"net/url"
	"os"
	"path/filepath"
	"strings"
	"testing"

	"github.com/delaneyj/toolbelt/db"
	"zombiezen.com/go/sqlite"
	"zombiezen.com/go/sqlite/sqlitex"
)

func TestStorefront(t *testing.T) {
	dir := t.TempDir()
	migrations, err := db.MigrationsFromFS(assets, "sql/migrations")
	if err != nil {
		t.Fatal(err)
	}
	database, err := db.NewDatabase(context.Background(), db.DatabaseWithFilename(filepath.Join(dir, "store.db")), db.DatabaseWithMigrations(migrations))
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() { database.Close() })
	checkIndexCount := func(want int64) {
		t.Helper()
		err := database.ReadTX(context.Background(), func(tx *sqlite.Conn) error {
			stmt := tx.Prep(`SELECT COUNT(*) FROM sqlite_schema WHERE type='index'
				AND name IN ('products_by_subcategory','product_names','subcollections_by_category','subcategories_by_subcollection')`)
			defer stmt.Reset()
			if _, err := stmt.Step(); err != nil {
				return err
			}
			if got := stmt.ColumnInt64(0); got != want {
				t.Errorf("catalog indexes: got %d, want %d", got, want)
			}
			return nil
		})
		if err != nil {
			t.Fatal(err)
		}
	}
	checkIndexCount(0)
	dump := filepath.Join(dir, "data.zip")
	f, err := os.Create(dump)
	if err != nil {
		t.Fatal(err)
	}
	archive := zip.NewWriter(f)
	entry, err := archive.Create("data.sql")
	if err != nil {
		t.Fatal(err)
	}
	_, err = io.WriteString(entry, `COPY public.collections (id, name, slug) FROM stdin;
1	Art	art
\.
COPY public.categories (slug, name, collection_id, image_url) FROM stdin;
pencils	Pencils	1	\N
\.
COPY public.products (slug, name, description, price, subcategory_slug, image_url) FROM stdin;
graphite	Soft Graphite Pencil	Sketching pencil	3.49	soft	\N
carbon	Soft Carbon Pencil	Drawing pencil	1.50	soft	\N
\.
COPY public.subcategories (slug, name, subcollection_id, image_url) FROM stdin;
soft	Soft pencils	1	\N
\.
COPY public.subcollections (id, name, category_slug) FROM stdin;
1	Sketching	pencils
\.
`)
	if err != nil {
		t.Fatal(err)
	}
	if err := archive.Close(); err != nil {
		t.Fatal(err)
	}
	if err := f.Close(); err != nil {
		t.Fatal(err)
	}
	if err := seed(context.Background(), database, dump); err != nil {
		t.Fatal(err)
	}
	checkIndexCount(4)
	h, err := newStore(context.Background(), database, false)
	if err != nil {
		t.Fatal(err)
	}
	server := httptest.NewServer(h)
	defer server.Close()
	client := server.Client()
	client.Jar, _ = cookiejar.New(nil)
	check := func(method, path string, form url.Values, status int, match string) {
		t.Helper()
		req, err := http.NewRequest(method, server.URL+path, strings.NewReader(form.Encode()))
		if err != nil {
			t.Fatal(err)
		}
		req.Header.Set("Content-Type", "application/x-www-form-urlencoded")
		res, err := client.Do(req)
		if err != nil {
			t.Fatal(err)
		}
		defer res.Body.Close()
		b, err := io.ReadAll(res.Body)
		if err != nil {
			t.Fatal(err)
		}
		if res.StatusCode != status || !strings.Contains(string(b), match) {
			t.Fatalf("%s %s: HTTP %d, expected %d and %q; body %.500s", method, path, res.StatusCode, status, match, b)
		}
	}
	for _, v := range [][2]string{{"/", "Explore 2 products"}, {"/art", "Pencils"}, {"/products/pencils", "Sketching"}, {"/products/pencils/soft", "2 Products"}, {"/products/pencils/soft/graphite", "Soft Carbon Pencil"}, {"/api/search?q=so", "graphite"}, {"/api/search?q=gra+pen", "graphite"}} {
		check("GET", v[0], nil, 200, v[1])
	}
	// A Datastar patch has its own representation and cache policy.
	search := httptest.NewRequest(http.MethodGet, "/api/search?datastar="+url.QueryEscape(`{"q":"gra pen"}`), nil)
	search.Header.Set("Datastar-Request", "true")
	patch := httptest.NewRecorder()
	h.ServeHTTP(patch, search)
	if patch.Header().Get("Cache-Control") != "private, max-age=15" || patch.Code != http.StatusOK || !strings.Contains(patch.Body.String(), "Soft Graphite Pencil") ||
		!strings.HasPrefix(patch.Header().Get("Content-Type"), "text/event-stream") || patch.Header().Get("Vary") != "Datastar-Request" {
		t.Fatalf("unexpected cached search patch: %v %s", patch.Header(), patch.Body.String())
	}
	// The catalog is immutable in production. Change a fixture to distinguish
	// reuse of rendered bytes from a fresh SQL query on the JSON path.
	if err := database.WriteTX(t.Context(), func(tx *sqlite.Conn) error {
		return sqlitex.ExecuteScript(tx, "UPDATE products SET name='Updated Graphite Pencil' WHERE slug='graphite'", nil)
	}); err != nil {
		t.Fatal(err)
	}
	repeated := httptest.NewRecorder()
	h.ServeHTTP(repeated, search)
	if repeated.Body.String() != patch.Body.String() {
		t.Fatal("cached patch changed")
	}
	jsonResult := httptest.NewRecorder()
	h.ServeHTTP(jsonResult, httptest.NewRequest("GET", "/api/search?q=gra+pen", nil))
	if jsonResult.Header().Get("Cache-Control") != "no-store" || !strings.Contains(jsonResult.Body.String(), "Updated Graphite Pencil") {
		t.Fatalf("fresh JSON: %v %s", jsonResult.Header(), jsonResult.Body.String())
	}
	check("GET", "/products/wrong/soft/graphite", nil, 404, "not found")
	check("POST", "/cart/add/graphite", nil, 200, "$3.49")
	check("POST", "/cart/add/graphite", nil, 200, "$6.98")
	account := url.Values{"username": {"artist"}, "password": {"some passphrase"}}
	check("POST", "/account/register", account, 200, "$6.98")
	check("GET", "/order-history", nil, 200, "no previous orders")
	check("POST", "/cart/remove/graphite", nil, 200, "Your cart is empty")
	check("POST", "/cart/add/graphite", nil, 200, "$3.49")
	check("POST", "/cart/increase/graphite", nil, 200, "$6.98")
	check("POST", "/api/orders/place", nil, 200, "PO-")
	check("POST", "/api/orders/place", nil, 409, "Your cart is empty")
	check("GET", "/order-history?size=10&page=999", nil, 200, "$6.98")
	check("POST", "/account/logout", nil, 200, "Log in")
	check("GET", "/order-history", nil, 200, "Log in to view")
	check("POST", "/account/login", account, 200, "artist")
}
