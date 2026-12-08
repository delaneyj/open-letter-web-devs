package main

import (
	"bytes"
	"context"
	"crypto/sha256"
	"encoding/hex"
	"errors"
	"fmt"
	"io"
	"log"
	"net/http"
	"net/url"
	"os"
	"path/filepath"
	"strconv"
	"strings"
	"sync"
	"sync/atomic"
	"time"

	"github.com/benbjohnson/hashfs"
	"github.com/delaneyj/toolbelt/db"
	"github.com/dustin/go-humanize"
	lru "github.com/hashicorp/golang-lru/v2"
	"github.com/klauspost/compress/zstd"
	"golang.org/x/sync/singleflight"
	"remix-revolt/data-faster-go/sql/zz"
	"zombiezen.com/go/sqlite"
)

var staticFiles = hashfs.NewFS(assets)

var renderBuffers = sync.Pool{New: func() any { return new(bytes.Buffer) }}

func releaseRenderBuffer(buf *bytes.Buffer) {
	if buf.Cap() <= 256<<10 {
		buf.Reset()
		renderBuffers.Put(buf)
	}
}

func staticPath(name string) string { return "/" + staticFiles.HashName("static/"+name) }

type tile struct {
	Name, Link, Image, Price, Description string
	Count                                 int64
}

type catalogCategory struct {
	name       string
	collection tile
}
type section struct {
	Name, Link string
	Tiles      []tile
}
type store struct {
	wishlistRevision atomic.Uint64
	orderRevision    atomic.Uint64
	telemetry        analyticsTelemetry
	codecs           *encoders
	images           *catalogImages
	catalogHTML      *lru.Cache[string, catalogResponse]
	rendering        singleflight.Group
	searchFragments  *lru.Cache[string, searchFragment]
	db               *db.Database
	catalog          []section
	categories       map[string]catalogCategory
	total            int64
}
type catalogMarkup []byte

func (markup catalogMarkup) Render(ctx context.Context, w io.Writer) error {
	_, err := w.Write(markup)
	return err
}

type catalogResponse struct {
	title, kind string
	body        []byte
	image       string
	etag        string
}

type page struct {
	Wishlist                                                                []wishlistColumn
	History                                                                 orderHistory
	WishlistSaved                                                           bool
	Analytics                                                               analyticsSnapshot
	InlineHero                                                              string
	View, Collection, Heading                                               string
	ProductCount                                                            int64
	CategoryCount                                                           int
	Layout                                                                  catalogMarkup
	StreamCatalog                                                           bool
	Title, Kind, User, Description, Image, Price, Slug, Prev, Next, Summary string
	Nav, Sections                                                           []section
	Crumbs                                                                  []tile
	Cart                                                                    []zz.CartItemsRes
	Count, Total                                                            int64
}

func path(parts ...string) string {
	escaped := make([]string, len(parts))
	for i, p := range parts {
		escaped[i] = url.PathEscape(p)
	}
	return "/" + strings.Join(escaped, "/")
}
func money(c int64) string { return fmt.Sprintf("$%d.%02d", c/100, c%100) }
func appendTile(sections *[]section, name, link string, t tile) {
	n := len(*sections)
	if n == 0 || (*sections)[n-1].Name != name {
		*sections = append(*sections, section{Name: name, Link: link})
		n++
	}
	group := &(*sections)[n-1]
	group.Tiles = append(group.Tiles, t)
}

func newStore(ctx context.Context, database *db.Database, precache bool) (http.Handler, error) {
	cache, err := lru.New[string, searchFragment](10_000)
	if err != nil {
		return nil, err
	}
	codecs, err := newEncoders(17, 3, zstd.SpeedFastest, 8)
	if err != nil {
		return nil, err
	}
	static, err := staticHandler()
	if err != nil {
		return nil, err
	}
	images, err := newCatalogImages(database.Path(), codecs)
	if err != nil {
		return nil, err
	}
	pages, err := lru.New[string, catalogResponse](96)
	if err != nil {
		return nil, err
	}
	s := &store{catalogHTML: pages, codecs: codecs, images: images, db: database, categories: map[string]catalogCategory{}, searchFragments: cache}
	err = database.ReadTX(ctx, func(tx *sqlite.Conn) error {
		urls, err := zz.OnceCatalogImageSources(tx)
		if err != nil {
			return err
		}
		s.images.register(urls)
		rows, err := zz.OnceCatalog(tx)
		if err != nil {
			return err
		}
		for _, r := range rows {
			s.categories[r.Slug] = catalogCategory{name: r.Name, collection: tile{Name: r.Section, Link: path(r.Collection)}}
			appendTile(&s.catalog, r.Section, path(r.Collection), tile{Name: r.Name, Link: path("products", r.Slug), Image: s.images.path(r.Image, 48)})
		}
		s.total, err = zz.OnceProductCount(tx)
		return err
	})
	if err != nil {
		return nil, err
	}
	if s.total == 0 {
		return nil, errors.New("empty catalog; run with -seed ../data/data.zip")
	}
	// Existing seeded catalogs can acquire new lookup indexes without a reimport.
	if err := database.WriteTX(ctx, createCatalogIndexes); err != nil {
		return nil, err
	}
	if precache {
		// Each loader owns a size until all prepared responses are ready to serve.
		start := time.Now()
		var loaders sync.WaitGroup
		var counts [3]int
		var sizes [3]int64
		images.prepared = make(map[string]map[string][]byte, 3)
		for i, size := range []string{"40", "48", "256"} {
			bucket := map[string][]byte{}
			images.prepared[size] = bucket
			loaders.Go(func() {
				dir := filepath.Join(images.dir, size)
				entries, err := os.ReadDir(dir)
				if err != nil && !errors.Is(err, os.ErrNotExist) {
					log.Printf("read image cache %s: %v", dir, err)
				}
				for _, entry := range entries {
					name := entry.Name()
					key, coding := name, "identity"
					if strings.HasSuffix(name, ".br") {
						key, coding = strings.TrimSuffix(name, ".br"), "br"
					} else if strings.HasSuffix(name, ".zstd") {
						key, coding = strings.TrimSuffix(name, ".zstd"), "zstd"
					}
					if _, known := images.sources[key]; !known || entry.IsDir() {
						continue
					}
					file := filepath.Join(dir, name)
					data, err := os.ReadFile(file)
					if err != nil {
						log.Printf("read prepared image %s: %v", file, err)
						continue
					}
					bucket[imageTag(size, key, coding)] = data
					counts[i]++
					sizes[i] += int64(len(data))
				}
			})
		}
		loaders.Wait()
		log.Printf("precached %d image representations (%d bytes) in %s", counts[0]+counts[1]+counts[2], sizes[0]+sizes[1]+sizes[2], time.Since(start).Round(time.Millisecond))

	}
	mux := http.NewServeMux()
	mux.HandleFunc("GET /img/{size}/{key}", s.images.serve)
	mux.Handle("GET /static/", static)
	for _, route := range []string{"/{$}", "/{collection}", "/products/{category}", "/products/{category}/{sub}", "/products/{category}/{sub}/{product}", "/order", "/order-history", "/account", "/wishlist", "/analytics", "/architecture"} {
		mux.HandleFunc("GET "+route, s.show)
	}
	blocks, err := newCatalogStream(ctx, s.catalog)
	if err != nil {
		return nil, err
	}
	mux.Handle("GET /catalog/blocks", blocks)
	mux.HandleFunc("GET /api/search", s.search)
	mux.HandleFunc("POST /api/orders/place", s.placeOrder)
	mux.HandleFunc("GET /order/updates", s.orderUpdates)
	mux.HandleFunc("GET /healthz/perf", s.healthPerformance)
	mux.HandleFunc("GET /healthz", func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Cache-Control", "no-store")
		_, _ = w.Write([]byte("ok"))
	})
	mux.HandleFunc("POST /cart/{action}/{slug}", s.cart)
	mux.HandleFunc("POST /account/{action}", s.auth)
	mux.HandleFunc("POST /wishlist/{action}", s.wishlistCommand)
	mux.HandleFunc("GET /wishlist/updates", s.wishlistUpdates)
	mux.HandleFunc("GET /analytics/stream", s.analyticsUpdates)
	return http.NewCrossOriginProtection().Handler(s.telemetry.wrap(mux)), nil
}

var missing = errors.New("page not found")

func session(r *http.Request) string {
	c, err := r.Cookie("data_faster")
	if err == nil && len(c.Value) == 26 {
		return c.Value
	}
	return ""
}
func setSession(w http.ResponseWriter, r *http.Request, token string) {
	http.SetCookie(w, &http.Cookie{Name: "data_faster", Value: token, Path: "/", HttpOnly: true, SameSite: http.SameSiteLaxMode, Secure: r.TLS != nil})
}
func fail(w http.ResponseWriter, r *http.Request, err error) {
	if errors.Is(err, missing) {
		http.NotFound(w, r)
		return
	}
	log.Printf("%s: %v", r.URL.Path, err)
	http.Error(w, "Unable to load store", 500)
}
func (s *store) loadCart(tx *sqlite.Conn, token string, p *page) error {
	rows, err := zz.OnceCartItems(tx, token)
	if err != nil {
		return err
	}
	p.Cart = rows
	for i, r := range rows {
		p.Cart[i].Image = s.images.path(r.Image, 48)
		p.Count += r.Quantity
		p.Total += r.Cents * r.Quantity
	}
	return nil
}

func (s *store) show(w http.ResponseWriter, r *http.Request) {
	p := page{Nav: s.catalog, Kind: "catalog"}
	p.StreamCatalog = r.URL.Path == "/" && r.URL.Query().Get("layout") == "stream"
	token := session(r)
	if token != "" {
		err := s.readTX(r.Context(), func(tx *sqlite.Conn) error {
			users, err := zz.OnceSessionUser(tx, token)
			if err != nil {
				return err
			}
			if len(users) > 0 {
				p.User = users[0]
			}
			return s.loadCart(tx, cartKey(token, p.User), &p)
		})
		if err != nil {
			fail(w, r, err)
			return
		}
	}
	w.Header().Set("Cache-Control", "private, no-store")
	w.Header().Add("Vary", "Cookie")
	coding, ok := selectCoding(w, r, "br")
	if !ok {
		return
	}
	switch r.URL.Path {
	case "/order":
		p.Title, p.Kind = "Cart", "order"
	case "/order-history":
		p.Title, p.Kind = "Order history", "history"
		if p.User != "" {
			err := s.readTX(r.Context(), func(tx *sqlite.Conn) error {
				return s.loadOrderHistory(tx, p.User, r.URL.Query(), &p.History)
			})
			if err != nil {
				fail(w, r, err)
				return
			}
		}
	case "/account":
		p.Title, p.Kind = "Account", "account"
	case "/wishlist":
		p.Title, p.Kind = "Wishlist", "wishlist"
		if p.User != "" {
			err := s.readTX(r.Context(), func(tx *sqlite.Conn) error {
				var err error
				p.Wishlist, err = s.readWishlist(tx, p.User)
				return err
			})
			if err != nil {
				fail(w, r, err)
				return
			}
		}
	case "/analytics":
		p.Title, p.Kind = "Analytics", "analytics"
		var err error
		p.Analytics, err = s.analyticsSnapshot(r.Context())
		if err != nil {
			fail(w, r, err)
			return
		}
	case "/architecture":
		p.Title, p.Kind = "Architecture", "architecture"
	default:
		if p.User != "" && r.PathValue("product") != "" {
			err := s.readTX(r.Context(), func(tx *sqlite.Conn) error {
				if err := s.browse(tx, r, &p); err != nil {
					return err
				}
				items, err := zz.OnceWishlistSaved(tx, zz.WishlistSavedParams{Username: p.User, Slug: p.Slug})
				p.WishlistSaved = len(items) > 0
				return err
			})
			if err != nil {
				fail(w, r, err)
				return
			}
			break
		}
		key := r.URL.EscapedPath()
		if p.StreamCatalog {
			key += "?layout=stream"
		} else if r.PathValue("sub") != "" && r.PathValue("product") == "" {
			key += "?page=" + r.URL.Query().Get("page")
		}
		guest := p.User == "" && len(p.Cart) == 0
		part := "layout"
		if guest {
			part = coding
		}
		entry, err := s.catalogResponse(r, key, part, p.StreamCatalog)
		if err != nil {
			fail(w, r, err)
			return
		}
		if entry.image != "" {
			w.Header().Set("Link", "<"+entry.image+">; rel=preload; as=image; fetchpriority=high")
		}
		if guest {
			w.Header().Set("Cache-Control", "private, no-cache")
			w.Header().Set("ETag", entry.etag)
			if matchesCatalogETag(r.Header.Values("If-None-Match"), entry.etag) {
				w.WriteHeader(http.StatusNotModified)
				return
			}
			w.Header().Set("Content-Type", "text/html; charset=utf-8")
			if err := writeRepresentation(w, r, coding, entry.body); err != nil {
				log.Print(err)
			}
			return
		}
		p.Title, p.Kind, p.Image, p.Layout = entry.title, entry.kind, entry.image, entry.body
	}
	w.Header().Set("Content-Type", "text/html; charset=utf-8")
	if coding == "identity" && r.Method != http.MethodHead {
		if err := storefront(p).Render(r.Context(), w); err != nil {
			log.Print(err)
		}
		return
	}
	buf := renderBuffers.Get().(*bytes.Buffer)
	defer releaseRenderBuffer(buf)
	if err := storefront(p).Render(r.Context(), buf); err != nil {
		fail(w, r, err)
		return
	}
	body, err := s.codecs.encodeHTML(coding, buf.Bytes(), r.URL.Path == "/")
	if err != nil {
		fail(w, r, err)
		return
	}
	if err := writeRepresentation(w, r, coding, body); err != nil {
		log.Print(err)
	}
}

// Catalog entries contain public markup. Session data never enters this method.
func (s *store) catalogResponse(r *http.Request, path, part string, stream bool) (catalogResponse, error) {
	key := part + ":" + path
	if cached, ok := s.catalogHTML.Get(key); ok {
		return cached, nil
	}
	value, err, _ := s.rendering.Do(key, func() (any, error) {
		if cached, ok := s.catalogHTML.Get(key); ok {
			return cached, nil
		}
		ctx, cancel := context.WithTimeout(context.WithoutCancel(r.Context()), 10*time.Second)
		defer cancel()
		p := page{Kind: "catalog", Nav: s.catalog, StreamCatalog: stream}
		if err := s.readTX(ctx, func(tx *sqlite.Conn) error {
			return s.browse(tx, r, &p)
		}); err != nil {
			return nil, err
		}
		if part != "layout" && p.View == "product" && p.Image != "" {
			p.InlineHero = s.images.inlineHero(p.Image)
		}
		component := storefront(p)
		if part == "layout" {
			component = storefrontLayout(p)
		}
		buf := renderBuffers.Get().(*bytes.Buffer)
		defer releaseRenderBuffer(buf)
		if err := component.Render(ctx, buf); err != nil {
			return nil, err
		}
		entry := catalogResponse{title: p.Title, kind: p.Kind, image: p.Image}
		if p.InlineHero != "" {
			entry.image = ""
		}
		if part == "layout" || part == "identity" {
			entry.body = bytes.Clone(buf.Bytes())
		} else {
			var err error
			entry.body, err = s.codecs.encodeHTML(part, buf.Bytes(), r.URL.Path == "/")
			if err != nil {
				return nil, err
			}
		}
		if part != "layout" {
			hash := sha256.Sum256(entry.body)
			entry.etag = strconv.Quote(hex.EncodeToString(hash[:16]))
		}
		if cap(entry.body) <= 256<<10 && len(key) <= 4096 {
			s.catalogHTML.Add(key, entry)
		}
		return entry, nil
	})
	if err != nil {
		return catalogResponse{}, err
	}
	return value.(catalogResponse), nil
}

func (s *store) browse(tx *sqlite.Conn, r *http.Request, p *page) error {
	category, sub, product := r.PathValue("category"), r.PathValue("sub"), r.PathValue("product")
	if category == "" {
		if collection := r.PathValue("collection"); collection != "" {
			for _, group := range s.catalog {
				if group.Link == path(collection) {
					p.Title, p.Heading, p.View, p.Collection = group.Name, group.Name, "collection", group.Link
					p.Crumbs = []tile{{Name: group.Name, Link: group.Link}}
					p.Sections = []section{group}
					return nil
				}
			}
			return missing
		}
		p.Title = "Explore " + humanize.Comma(s.total) + " products"
		p.View, p.ProductCount, p.CategoryCount = "home", s.total, len(s.categories)
		p.Sections = s.catalog
		return nil
	}
	categoryInfo, ok := s.categories[category]
	if !ok {
		return missing
	}
	p.Title, p.Collection = categoryInfo.name, categoryInfo.collection.Link
	p.Crumbs = []tile{categoryInfo.collection, {Name: categoryInfo.name, Link: path("products", category)}}
	if sub == "" {
		rows, err := zz.OnceDepartments(tx, category)
		if err != nil {
			return err
		}
		p.View = "category"
		var total int64
		for _, row := range rows {
			total += row.ProductCount
			appendTile(&p.Sections, row.Section, "", tile{Name: row.Name, Image: s.images.path(row.Image, 48), Link: path("products", category, row.Slug), Count: row.ProductCount})
		}
		p.Heading = humanize.Comma(total) + " Products"
		return nil
	}
	names, err := zz.OnceFindSubcategory(tx, zz.FindSubcategoryParams{Slug: sub, CategorySlug: category})
	if err != nil {
		return err
	}
	if len(names) == 0 {
		return missing
	}
	p.Title, p.View = names[0], "subcategory"
	p.Crumbs = append(p.Crumbs, tile{Name: p.Title, Link: path("products", category, sub)})
	if product != "" {
		rows, err := zz.OnceFindProduct(tx, product)
		if err != nil {
			return err
		}
		if len(rows) == 0 || rows[0].SubcategorySlug != sub {
			return missing
		}
		item := rows[0]
		p.Crumbs = append(p.Crumbs, tile{Name: item.Name, Link: path("products", category, sub, product)})
		p.View = "product"
		p.Kind, p.Title, p.Description, p.Image, p.Price, p.Slug = "product", item.Name, item.Description, s.images.path(item.Image, 256), money(item.Cents), item.Slug
		related, err := zz.OnceRelatedProducts(tx, zz.RelatedProductsParams{SubcategorySlug: sub, CurrentSlug: product})
		if err != nil {
			return err
		}
		for _, v := range related {
			appendTile(&p.Sections, "Explore more products", "", tile{Name: v.Name, Link: path("products", category, sub, v.Slug), Image: s.images.path(v.Image, 48), Price: money(v.Cents), Description: v.Description})
		}
		return nil
	}
	if r.URL.Query().Get("page") == "" {
		rows, err := zz.OnceProductsInSubcategory(tx, sub)
		if err != nil {
			return err
		}
		p.Heading = productHeading(int64(len(rows)))
		for _, row := range rows {
			appendTile(&p.Sections, "", "", tile{Name: row.Name, Image: s.images.path(row.Image, 48), Price: money(row.Cents), Description: row.Description, Link: path("products", category, sub, row.Slug)})
		}
		return nil
	}
	number := int64(1)
	if raw := r.URL.Query().Get("page"); raw != "" {
		number, err = strconv.ParseInt(raw, 10, 32)
		if err != nil || number < 1 {
			return missing
		}
	}
	count, err := zz.OnceSubcategorySize(tx, sub)
	if err != nil {
		return err
	}
	offset := (number - 1) * 60
	if offset > 0 && offset >= count {
		return missing
	}
	rows, err := zz.OnceProductPage(tx, zz.ProductPageParams{SubcategorySlug: sub, Offset: offset})
	if err != nil {
		return err
	}
	p.Heading = productHeading(int64(len(rows)))
	for _, row := range rows {
		appendTile(&p.Sections, "", "", tile{Name: row.Name, Image: s.images.path(row.Image, 48), Price: money(row.Cents), Description: row.Description, Link: path("products", category, sub, row.Slug)})
	}
	if number > 1 {
		p.Prev = fmt.Sprintf("?page=%d", number-1)
	}
	if offset+60 < count {
		p.Next = fmt.Sprintf("?page=%d", number+1)
	}
	return nil
}

func productHeading(count int64) string {
	if count == 1 {
		return "1 Product"
	}
	return humanize.Comma(count) + " Products"
}

func matchesCatalogETag(values []string, etag string) bool {
	for _, value := range values {
		for tag := range strings.SplitSeq(value, ",") {
			tag = strings.TrimPrefix(strings.TrimSpace(tag), "W/")
			if tag == "*" || tag == etag {
				return true
			}
		}
	}
	return false
}
