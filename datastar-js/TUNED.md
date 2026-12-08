# StarMaster (tuned)

A git worktree of `../starmaster` (branch `tuned`). `git diff` shows every change. It runs on
port 3346 with its own copy of the database (`nix run .#tuned` from the flake root).

## 0. Bug fix: SQL timing wrapper stacked on every call (`src/db/timing.ts`)

`instrumentDatabase` wraps every statement that `db.query()` returns. bun:sqlite caches
statements by SQL text and returns the same object each time, so call sites that call
`db.query(sql)` per request get wrapped again on every call. `getMeta()`, which runs on
every home page request through `isCatalogReady()`, is one. Each home request added one
wrapper layer. In a CPU profile under load the chain reached 6,931 layers deep and took
about 59% of CPU. After about a million home requests the original server returns **HTTP
500 on `/`** (stack overflow); the other routes fail about once every 5 s through
`getCatalogSnapshot`. The fix wraps each statement once (a `WeakSet` guard) and shortens the
SQL text once per statement instead of on every execution. On its own, it takes the
uncached home page from 129–183 req/s to 737–949 req/s.

## 1. Shared cached page, per-visitor state over `/live`

The original builds every page for each visitor: it renders the HTML and compresses it again
on each request. The home page (235 KB) tops out near 180 req/s. Here the catalog pages
(home, collection, category, subcategory, product) are rendered **once, as an anonymous
visitor**. They are stored compressed with Brotli and served from memory with an `ETag`
(`If-None-Match` returns 304).

The first events on `GET /live` fill in everything that belongs to the visitor:

| Per-visitor part                      | Before                       | Now                                       |
| ------------------------------------- | ---------------------------- | ----------------------------------------- |
| `tabId` / `pageInstanceId` signals    | baked into `<body>`          | `datastar-patch-signals` on connect       |
| cart badges (header and popover)      | baked into the header        | first patch on `/live` (already existed)  |
| account popover (logged-in users)     | baked into the header        | `#auth-popover` patch on connect          |
| wishlist button (product page)        | rendered only for users      | empty `#wishlist-slot`, patched on connect |

Files: `src/app/page-cache.ts`, `renderCachedPage` in `src/app/page-response.ts`,
`src/routes/pages.ts`, `src/routes/live.ts`.

Tradeoffs:

- **The CSP nonce is shared per cache entry.** Datastar runs its expressions through
  `<script nonce>` tags read from `<html data-nonce>` (the CSP has no `unsafe-eval`), so the
  cached HTML must carry a nonce. Each entry makes its own random nonce and expires after
  `PAGE_CACHE_TTL_MS` (default 10 min). `cspNonceOverrideMiddleware` (outside
  `secureHeaders`) puts that nonce into the CSP header. This is acceptable only because
  these pages render no user-supplied content.
- **A logged-in user briefly sees the anonymous header** until `/live` connects, which takes
  one round trip.
- Turn it off with `PAGE_CACHE=0`. Entries are capped by `PAGE_CACHE_MAX` (default 20k) and
  cleared when the catalog is seeded again (`getCatalogVersion()`).

## 2. `/live` stream fixes (from derekr's Datastar practices)

- **One Brotli encoder per connection, flushed after each event** (`compressSseResponse` in
  `src/lib/datastar.ts`). The original sent the stream uncompressed. Because Brotli keeps
  its dictionary across events, search traffic is about 26× smaller. Compressing each event
  separately would give only about 6×.
- **Heartbeat** comment every 15 s, so proxies don't close an idle stream.
- **Stream on a hidden `#live` element**, not on `<body>`, opened with
  `requestCancellation: 'cleanup'`. The head script removes it on `pagehide` and puts it back
  on `pageshow` (back/forward cache restore). A page sitting in that cache then doesn't keep
  one of the browser's 6 HTTP/1.1 connections to the site.
- **Retries effectively forever** (`retryMaxCount: 1000000`, `retryMaxWait: 10000`), not
  the default 10 attempts. Each reconnect starts with a full snapshot, so missed events don't
  matter.
- `openWhenHidden` is left at the GET default (false). A hidden tab drops its stream and
  gets a fresh snapshot when it becomes visible again, which is cheaper for the server.

## 3. Core Web Vitals work (measured with the Remix PR's `scripts/bench.ts`, `nix run .#cwv`)

Each step was measured with `bench/fcp-trace.mjs` (main-thread time before first paint, from a
Chrome trace) and kept only if it helped.

| Change | Why | Effect |
| --- | --- | --- |
| Inline the minified CSS in the cached HTML | removes the render-blocking `styles.css` round trip | mobile home LCP 288 → 200 ms |
| `content-visibility: auto` on home shelves after the first | skips style, layout and paint for off-screen tiles | theme-toggle INP 184 → 40 ms (mobile) |
| **Inline `<svg>` icons instead of CSS `mask-image: url(data:…svg)`** | each distinct SVG used as a CSS image became its own SVG document during style recalc | style recalc before FCP: desktop 9.0 → 4.1 ms, mobile 27.8 → 9.6 ms |
| Root/body/page `:has()` → `data-theme` attribute, class, `~` sibling | cheaper invalidation | small; kept for simplicity |
| Images mirrored locally and pre-built as WebP | the benchmark had been loading full-size originals from Vercel blob storage | fair comparison with Remix |

Icons: `src/components/svg-icons.ts` was generated from the original `--icon-*` data URLs.
`svgIcon(name)` returns Hono's pre-escaped string, so templates write `${svgIcon("cart")}`.
The theme and nav-timing toggles render both state glyphs and CSS shows one. The order,
wishlist and order-history pages still use the mask icons; they are not in the benchmark.

## 4. No inline JS: one module entry, Datastar + Rocket

Modelled on derekr/datastar-ui-sdk.

- Every page has exactly one script: `<script type="module" src="/app.js">`. It imports plain
  `datastar.js` (v1.0.5) and `site.js`. Rocket was tried (`datastar-rocket.js`, as in
  datastar-ui-sdk), but no page defines a web component, so it was 10.5 KB (br) of unused JS
  and was removed. Add it back per page if a real component needs it. `site.js` holds the shared setup: the
  `data-persist-scroll` plugin (now restores the position too), the popover/`interestfor`
  polyfill, the search `aria-expanded` sync, mousedown navigation, and `#live`
  back/forward-cache handling. The import map is gone.
- **Theme without a script before paint:** the server renders
  `<html data-theme style="color-scheme">` from a `theme` cookie. The toggle is a
  `<form method="post" action="/theme">`, so it works without JS. With Datastar it flips
  `$theme` (a `data-effect` restyles `<html>`) and `@post('/theme')` stores the cookie
  (answer: 204). The shared page cache keys on the theme (3 variants per page).
- Speculation rules come from a `Speculation-Rules: "/speculation-rules.json"` header instead
  of an inline `<script type="speculationrules">`.
- What's left inline: the `ld+json` block (data, never executed), and highlight.js on
  `/architecture` (not a catalog page).
- The CSP still has a nonce, but only for Datastar's own expression scripts
  (`<html data-nonce>`).
- Removed features: cross-tab theme sync (it relied on localStorage `storage` events) and the
  scroll-restore anti-flash class. The sidebar now restores its position when Datastar
  attaches.

## 5. More server bugs fixed

- **Presence map grew without bound:** one entry per new `tabId`, pruned only when someone
  opened the analytics dashboard. It is now pruned every 45 s.
- **Perf sample buffers** did `splice(0, 1)` on a 500k-element array for every sample once
  full. They are now ring buffers.

## 6. @kitajs/html JSX (pilot)

The page frame and the catalog pages are `.tsx` components rendered by
[@kitajs/html](https://html.kitajs.org), which compiles JSX straight to string concatenation.

- Converted: the layout (`document.tsx`), header, footer, sidebar, breadcrumbs, search box,
  theme and nav-timing toggles, account popover, `<Icon>`, `<CartBadge>`, category tile,
  product card, and the home, collection, subcategory and product pages.
- Still Hono `html`: the category, order, order-history, wishlist, analytics, architecture and
  not-found pages and their components. They enter JSX through `fromHono()`; JSX enters Hono
  through `toHono()` (`src/lib/jsx.ts`). Those two names mark every boundary until the rest is
  converted.
- **Escaping:** Kita escapes attributes but not children by default. Text from data uses the
  `safe` attribute or `escapeHtml()`, and `bunx xss-scan $(find src -name "*.tsx")`
  (@kitajs/ts-html-plugin, also wired into tsconfig for the editor) reports no findings. Trusted
  pre-built HTML is typed `JSX.Element` (`fromHono`, `<Icon>`, `<CartBadge>`), not suppressed.
- **Datastar attributes:** `data-on:click`, `data-signals:x__ifmissing` and similar are valid JSX
  names. Names containing "." (`data-on:input__debounce.150ms`) go through a spread object.
- **Pages take their loader data as props:** every module is
  `Page: (data) => (data.found ? ProductPage(data) : NotFoundPage(data))`. Each `index.ts`
  exports `XPageData` (the found branch of its loader type), and the page destructures it. The
  Hono pages use the same signature.
- **Verified identical:** a normalized DOM and the rendered `innerText` of home (light and
  dark), collection, category, subcategory, product and a logged-in order page match the
  pre-JSX output exactly (`bench/html-snap.mjs`), apart from per-session random ids. Smoke,
  icon and screenshot checks also pass.
- **Speed:** a full home-page render (layout plus 549 tiles) takes 0.27 ms. It only runs on a
  page-cache miss.

## 7. Beating Remix on Core Web Vitals (round 2)

Every change here was found with a trace or an A/B and kept only if measured; each is
pixel-identical in the screenshot diffs unless noted.

| Change | Finding | Effect |
| --- | --- | --- |
| **Official Datastar release** (`public/datastar.js`, v1.0.5) | A custom bundle without the 9 unused plugins saved 0.7 KB with Brotli (12.8 → 12.1 KB), not worth a build step. | 35.7 KB raw, 12.8 KB br |
| **`data-ignore` on static regions** (tile/product grids, sidebar list, hero, breadcrumbs, category sections) | Datastar start-up walks every element; these have no `data-*` attributes | home TBT 16 → 11 ms |
| **Footer and related products streamed over `/live`** (`FooterShell`, `RelatedProducts`) | The footer and the below-the-fold grid were a large part of the first layout. The shell keeps the same boxes; the contents sit in `<noscript>` (no parse or layout cost with JS, full fallback without), and `/live` patches them on connect. | product mobile FCP about −30 ms |
| **Category thumbnails: eager only for the first 8** | All 94 were `loading="eager"` | category mobile FCP about −28 ms |
| **Serif stack: dropped "New York" and "Palatino"** | Most of first-layout time was font-family lookups for fonts that don't exist on a cold renderer. These two never render on any platform (Safari reaches New York through `ui-serif`; Palatino is shadowed by Iowan Old Style or Palatino Linotype). | about −5 ms layout |
| **`.logo-mark` weight 700 → 600** | One serif weight means one set of lookups; no font in the stack has a semibold face, so it renders identically | subcategory desktop layout 24 → 17 ms (Remix 20) |
| **Theme switch suspends transitions** (`data-theme-switching`, set and cleared in the body `data-effect`) | Switching themes started about 560 color transitions, about 10 frames of restyle and paint | theme click: paint 17.7 → 3.1 ms, INP 32 → 24 ms |

Things tried and rejected (measured, no gain): deferring Datastar's start until after the first
frame; dropping `modulepreload`; upstream's critical-CSS subset; an LCP image preload (tuned's
LCP element is text); fewer eager images on home; removing the header and footer
`backdrop-filter` (an early "gain" here was the A/B harness corrupting CSS inside
`@supports`, since fixed).

Visible trade-off still available: a short serif stack (`ui-serif, Georgia, serif`) takes
category mobile FCP from 104 to 80 ms, but Mac and Windows Chrome would then render Georgia
instead of Iowan Old Style or Palatino Linotype. Not applied.
