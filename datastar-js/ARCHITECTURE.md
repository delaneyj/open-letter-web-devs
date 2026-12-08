# Architecture

StarMaster (tuned) is a multi-page catalog of 1,008,768 products. Every page is server-rendered HTML
with the same markup and CSS as the Remix 3 StarMaster demo (remix-run/remix PR #12513). The
interactive parts are Datastar `data-*` attributes. There is no client router, no page script and no
open stream on catalog pages. Bun serves one Hono app; SQLite (WAL) holds the catalog, sessions,
carts, orders and wishlists.

## Requests

`src/index.ts` mounts the routes on one process:

| Module | Serves |
| --- | --- |
| `src/routes/pages.ts` | HTML pages, rendered by `renderPage` / `renderCachedPage` from `src/pages/<name>/` |
| `src/routes/api/` | Datastar commands and queries: search, cart, orders, wishlist, theme, auth; images; health |
| `src/routes/analytics-live.ts` | `GET /analytics/stream`, the one long-lived stream (the live dashboard) |
| `src/app/static-assets.ts` | `/datastar.js`, `/styles.css`, `/analytics-globe.js`, icons, speculation rules, compressed in memory at startup |

## Pages

Each `src/pages/<name>/index.ts` exports a `PageModule` (`loader`, `meta`, `Page`); `Page` renders
Kita TSX in `page.tsx`. The layout is `src/components/layout/document.tsx`.

| Path | Module |
| --- | --- |
| `/` | `home` (seeding notice until the catalog is imported) |
| `/:collection` | `collection` |
| `/products/:category` | `category` |
| `/products/:category/:subcategory` | `subcategory` |
| `/products/:category/:subcategory/:product` | `product` |
| `/order`, `/order-history` | `order`, `order-history` |
| `/wishlist` | `wishlist` (signed-in board) |
| `/analytics`, `/architecture` | `analytics`, `architecture` |

Catalog pages for visitors who are not signed in and have an empty cart are rendered once per theme
and path and served from memory (`src/app/page-cache.ts`). Everyone else gets a per-request render.

Catalog data comes from `src/data/catalog.ts`, a port of the Remix demo's catalog module (same
queries, same order). Cart, order and wishlist data: `src/data/` and `src/db/queries/`.

## Interactions

Datastar sends `Datastar-Request: true` with each `@get`/`@post`. The route answers that same request
with Datastar events in the body (`sseElementPatches` in `src/lib/datastar.ts`, built once and
brotli-compressed), and answers a plain browser request with a page or a redirect, so forms work
without JavaScript.

| Interaction | Request | Response |
| --- | --- | --- |
| Search | `GET /api/search` | results patch + `$_searchOpen` |
| Add to cart | `POST /api/cart/add` | both cart badges + confirmed message |
| Cart quantity / remove | `POST /api/cart/update`, `/api/cart/remove` | cart lines, summary, badges |
| Place order | `POST /order` | empty cart, badges, toast |
| Order history pages | `GET /api/orders/history?page=N` | list patch |
| Wishlist toggle / board edits | `POST /wishlist/toggle`, `/wishlist/move`, `/wishlist/lists…` | saved state or board patch |
| Theme | `POST /theme?to=…` | cookie + `$theme` |
| Log in / sign up | `POST /auth/login`, `/auth/signup` | error text or navigation |

Controls show intent while a request is in flight (`data-indicator` → `aria-busy`) and show the result
only when the server confirms it. Requests carry the target state, so retries are harmless.

## Identity

- **Sessions**: HTTP-only cookie (`src/lib/auth/session.ts`).
- **Guests**: the `tab_id` cookie keys a guest cart; signing up promotes the guest.
- **CSRF**: Hono's origin check, or `APP_ORIGIN` (comma-separated) when set.

## Data and images

- **Database**: `DATABASE_PATH` (default `./data/starmaster.db`).
- **Seed**: `bun run seed` (`scripts/seed.ts`).
- **Images**: originals under `ORIGINALS_DIR`, WebP variants in `IMAGE_CACHE_DIR`, served at
  `/img/<size>/<key>` (the Remix demo's sizes 40, 48, 96, 256).

## Deploy

| Target | Config |
| --- | --- |
| Local | `bun run dev` (port 3344 when `PORT` is unset); in this repo, `nix run .#tuned` (3346) |
| Docker | `Dockerfile`, `docker-compose.yml` |
| Fly.io | `fly.toml` |
| Static CDN | Cloudflare R2: [docs/cloudflare-cdn.md](docs/cloudflare-cdn.md) |

Related: [TUNED.md](TUNED.md) (what changed and the measurements), [scripts.md](scripts.md),
[performance.md](performance.md).
