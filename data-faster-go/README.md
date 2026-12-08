# data-faster-go

A Go and Datastar port of the NextFaster storefront. The server renders templ pages and sends Datastar element patches for search suggestions and cart changes. The catalog, accounts, sessions, and cart live in SQLite. SQLC generates the Zombiezen accessors with the local Toolbelt plugin.

## Run

Run these commands from this directory. The flake supplies Go, SQLC, SQLite, and the libwebp encoder. `go.mod` pins github.com/delaneyj/toolbelt to the write-batch commit from delaneyj/toolbelt#39 (`WriteBatchTX` and the generated `Clear*` CRUD functions); move to a release once it merges.

```sh
# Generate the Go sources after checkout.
nix develop path:. -c ./generate.sh

# Once per new database. Use the repository's existing dump if present.
mkdir -p ../data
test -s ../data/data.zip || curl -fL --retry 3 -o ../data/data.zip \
  https://media.githubusercontent.com/media/ethanniser/NextFaster/main/data/data.zip
nix run path:. -- -seed ../data/data.zip

# Start the seeded store.
nix run path:.
```

Open [the local storefront](http://127.0.0.1:3345). The default database is `../data/data-faster.db`. Use `-db` to choose another file and `-listen` to change the address. The seed transaction imports all rows, rebuilds full-text search, and creates catalog lookup indexes before committing. A repeat import into a populated catalog exits without replacing data. By default, Go keeps downloaded originals and requested WebP sizes on disk beside the database. It serves 48 px thumbnails, 40 px search photos, and 256 px product photos. The image LRU holds up to 1,200 HTTP representations, including Brotli and Zstandard responses. An original on disk can supply additional sizes offline.

For a fully prepared deployment, run `nix run path:. -- -warm-images` and start the server with `-precache-images` to pin every prepared response in memory. Warmup skips completed files and accepts `-image-workers N` (default up to 16).

The catalog LRU stores up to 96 public HTML entries of up to 256 KiB each. Signed-out shoppers with empty carts can reuse a complete encoded page. For a personalized page, Go reuses the public catalog fragment and renders the shopper’s account and order details for that request. Reusable render buffers use `sync.Pool`; live compression uses at most eight workers per codec. The page inlines the embedded stylesheet so first paint does not wait for a CSS request. Standalone assets have hashfs content-hashed URLs. The server precompresses these files with Brotli and Zstandard using a 64 KiB window. It uses a 128 KiB window for pages and search. Larger Zstandard HTML responses begin with an independently decodable 8 KiB of HTML so the browser can paint while the rest downloads. When the browser accepts both encodings equally, the server prefers Brotli for embedded assets and Zstandard for dynamic responses. Catalog links support intent-based prefetch, and product pages preload their hero image.

The port includes collection, category, subcategory, product, cart, account, order-history, wishlist, analytics, and architecture pages. Search runs SQLC queries inside Toolbelt read transactions. SQLite reuses prepared statements per connection, and a bounded in-memory cache retains up to 10,000 rendered Datastar search patches for the read-only catalog. New searches use the product-name index for short prefixes and FTS5 for longer terms. The search endpoint returns JSON at `/api/search?q=pencil` and an element patch for Datastar requests. Browsers can cache each search patch privately for 15 seconds. JSON responses use `no-store`. Subcategory pages show the full product grid by default and support explicit 60-item pages. Product pages show up to 24 related items. Checkout saves a purchase order and its item details and clears the cart in the same SQLite transaction. Signed-in carts and paginated order history update across sessions.

The account wishlist supports multiple lists, saved products, and cross-tab updates. The board and product save buttons update after SQLite commits. The analytics page streams live traffic, resource usage, and latency, with an interactive globe for active viewers. The architecture page describes how the Go port renders pages and sends updates.

## Catalog scrolling

The [default homepage](http://127.0.0.1:3345/) includes every category link in the initial HTML. The [streamed homepage](http://127.0.0.1:3345/?layout=stream) also sends every category name and link immediately, with photos in the first collection. A Datastar init action requests `/catalog/blocks` once. Go sends the remaining grids as `datastar-patch-elements` events, up to three collections per event, then closes the connection. Each patch adds photos to links that already work with a mouse or keyboard. Both layouts use native CSS offscreen rendering and standard Datastar.

At startup, Go renders the immutable catalog patches and prepares identity, Brotli, and Zstandard representations with an encoder flush after each batch. Replaying the stream patches the same element IDs. All category links work with scripting disabled.

Run the interleaved desktop and mobile comparison from the repository root with `CHROME_BIN="$(command -v google-chrome)" REMIX_URL=http://127.0.0.1:44101 node bench/catalog-scroll.cjs`.

## Develop

```sh
nix develop path:.
./generate.sh
go test ./...
go run .
```

Generation uses the templ version pinned in go.mod and builds the SQLC plugin from the Toolbelt version in go.mod. `static/datastar.js` is the official Datastar v1.0.5 release. The generated code is ignored by Git. Rerun `./generate.sh` after editing templates, SQL queries, or migrations.

## Browser benchmarks

With both storefronts running, execute the Remix PR branch’s Playwright suite from the repository root:

```sh
CHROME_BIN="$(command -v google-chrome-stable)" ./bench/cwv.sh > vitals.json
```

The runner uses the installed StarMaster demo dependencies. Set `CHROME_BIN` to a Chrome executable or omit it to use Playwright’s Chromium. Set `DATASTAR_URL` and `REMIX_URL` to override the local origins. The suite measures cold and warm desktop loads, cold mobile loads at 4× CPU throttling and simulated Fast 4G, and a separate desktop/mobile interaction sequence. The interaction sequence searches for a product and adds it to a guest cart twice. It also toggles the theme when available.

The [Slow 4G comparison](../results/data-faster-go-slow4g-load/README.md) adds Lighthouse audits and a matched background workload from 128 hey connections per server. It includes all five browser metrics, transfer sizes, and reproduction commands.

[Original storefront](https://github.com/ethanniser/NextFaster) · [Datastar](https://data-star.dev/)

### Visually matched load comparison

The catalog views use the StarMaster reference structure and MIT-licensed styles. Go renders the HTML with templ and binds storefront actions with Datastar. The full-load runner checks five routes at 390 × 844 and 1440 × 900 in Playwright before starting hey. It keeps the paired screenshots and stops if any pixel differs beyond 0.4% color rounding.

Warm the Remix image disk cache by visiting the five routes first. Give Go a separate cache populated from the same resized WebPs so encoder differences cannot affect the screenshots or visual progress. Go also supports generating its own images when running independently.

```sh
python3 bench/prepare-visual-media.py data/data-faster.db \
  remix/demos/starmaster/tmp/img-cache /tmp/starmaster-shared-media
npm install --prefix /tmp/storefront-lh lighthouse@13.5.0 chrome-launcher@1.2.3
HEY_WORKERS=512 CWV_IMAGE_CACHE=/tmp/starmaster-shared-media \
  CWV_RESULTS=/tmp/storefront-parity-run CWV_LIGHTHOUSE_DIR=/tmp/storefront-lh \
  HEY_BIN="$(command -v hey)" CHROME_BIN="$(command -v google-chrome)" \
  python3 bench/cwv-full-load.py
```

The runner expects the Go binary at `data-faster-go/bin/data-faster-go`, the Remix dependencies, ImageMagick, and Linux CPU affinity for physical cores 0–15. The earlier rate-matched and 128-worker reports describe builds with different visual presentations.

Set `CWV_SERIAL=1 HEY_WORKERS=128` for an idle browser baseline and an uncapped 128-worker run with one active app at a time. That mode gives the active server four physical cores, four hey processes two cores each, and Chrome four separate cores. It suspends the other benchmark server while each workload runs.

[Isolated idle and 128-worker results](../results/data-faster-go-serial-saturation/README.md)

Catalog documents prefer Brotli when the browser accepts it at the same priority as Zstandard. The server caches complete guest HTML representations and serves validators for browser revalidation. It creates guest sessions only when an action needs one. Product documents can include a ready 256 px WebP of at most 32 KiB. Revalidating the unchanged product document reuses those bytes on repeat visits. Cached Brotli homepage documents flush after the heading. The Zstandard homepage fallback keeps the heading in its 32 KiB initial frame. The catalog uses the reference’s inline critical stylesheet. Datastar loads from the end of the document and skips static catalog markup. Account and order pages load the secondary stylesheet separately.

Search sends the request on input and marks pending results while it is in flight. Cart actions show pending intent immediately. The count and success message come from the server after its SQLite transaction succeeds. An unconfirmed request leaves the count alone and gives the user the option of checking the cart. [Immediate intent examples](https://romshark.github.io/ux-immediate-intent/)

[Current 128-worker comparison and the optimization screens](../results/data-faster-go-128-cache-validated/README.md)
