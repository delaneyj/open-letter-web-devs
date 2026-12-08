import type { PropsWithChildren } from "@kitajs/html";
// Markup of the Remix demo's ArchitecturePage + ArchitectureTabs island
// (app/actions/architecture-page.tsx, app/actions/public/architecture-tabs.tsx). The text is the
// demo's own; the tabs switch on the client-only `_archTab` signal instead of the island.

type ArchTabId = "compare" | "remix" | "sse" | "server";

const INITIAL_TAB: ArchTabId = "compare";

function TabPanel(props: PropsWithChildren<{ id: ArchTabId }>) {
  return (
    <div
      id={`arch-panel-${props.id}`}
      role="tabpanel"
      aria-labelledby={`arch-tab-${props.id}`}
      hidden={props.id !== INITIAL_TAB}
      data-attr:hidden={`$_archTab !== '${props.id}'`}
    >
      {props.children}
    </div>
  );
}

export function ArchitecturePage() {
  return (
    <>
      <header class="arch-hero">
        <div style="max-width: 38rem;">
          <p class="hero-eyebrow">Remix 3 Web-Standards Architecture</p>
          <h1 id="main-heading" class="count-heading" tabindex="-1" style="margin-bottom: .5rem;">
            Architecture
          </h1>
          <p class="hero-lede">
            StarMaster on Remix 3 serves the exact 1,008,768-product NextFaster SQLite + FTS5
            catalog with inline critical CSS, deferred off-screen shelves, selective{" "}
            <code>clientEntry()</code> islands, and real-time SSE + BroadcastChannel sync.
          </p>
          <ul class="arch-tags" aria-label="Core technologies">
            <li class="arch-tag">Remix 3 Router</li>
            <li class="arch-tag">Remix Component SSR</li>
            <li class="arch-tag">SQLite + FTS5</li>
            <li class="arch-tag">Inline Critical CSS</li>
            <li class="arch-tag">SSE + BroadcastChannel</li>
            <li class="arch-tag">Strict CSP Nonces</li>
          </ul>
        </div>

        <div class="arch-flow" aria-hidden="true">
          <span class="arch-node">Navigate</span>
          <span>→</span>
          <span class="arch-node arch-node--accent">HTML + Inline CSS</span>
          <span>→</span>
          <span class="arch-node">Remix Islands</span>
          <span>→</span>
          <span class="arch-node">Frame / SSE</span>
        </div>
      </header>

      <section class="panel-card" aria-labelledby="wire-comparison-heading">
        <h2 id="wire-comparison-heading">Critical path vs. SPA waterfalls</h2>
        <p class="muted" style="margin-bottom: 1rem;">
          Render-blocking bytes required before First Contentful Paint on a cold load.
        </p>
        <div class="wire-bar-row">
          <span>SPA / NextFaster</span>
          <div class="wire-bar-track">
            <div class="wire-bar-fill wire-bar-fill--muted" style="width: 100%;" />
          </div>
          <span class="subcategory-meta">~723 KiB JS + CSS</span>
        </div>
        <div class="wire-bar-row">
          <span>StarMaster (CDN CSS)</span>
          <div class="wire-bar-track">
            <div class="wire-bar-fill wire-bar-fill--muted" style="width: 28%;" />
          </div>
          <span class="subcategory-meta">21.5 KiB blocking CSS (2nd origin)</span>
        </div>
        <div class="wire-bar-row">
          <strong>StarMaster (Remix 3)</strong>
          <div class="wire-bar-track">
            <div class="wire-bar-fill" style="width: 6%;" />
          </div>
          <strong class="subcategory-meta" style="color: var(--accent1);">
            0 blocking CSS reqs (~1.8 KiB inline)
          </strong>
        </div>
      </section>

      {/* Architecture tabs (the Remix ArchitectureTabs island) */}
      <section
        class="panel-card"
        aria-label="Architecture deep dive"
        data-signals:_arch-tab={`'${INITIAL_TAB}'`}
      >
        <div class="arch-tabs" role="tablist" aria-label="Architecture topics">
          {(
            [
              { id: "compare", label: "vs React" },
              { id: "remix", label: "Remix 3" },
              { id: "sse", label: "Live SSE" },
              { id: "server", label: "Server & SQLite" },
            ] satisfies { id: ArchTabId; label: string }[]
          ).map((tab) => (
            <button
              id={`arch-tab-${tab.id}`}
              type="button"
              role="tab"
              class="arch-tab"
              aria-selected={tab.id === INITIAL_TAB ? "true" : "false"}
              aria-controls={`arch-panel-${tab.id}`}
              tabindex={tab.id === INITIAL_TAB ? "0" : "-1"}
              data-attr={`{'aria-selected': $_archTab === '${tab.id}' ? 'true' : 'false', tabindex: $_archTab === '${tab.id}' ? '0' : '-1'}`}
              data-on:click={`$_archTab = '${tab.id}'`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <TabPanel id="compare">
          <div class="arch-grid">
            <article class="arch-card">
              <h3>Component → direct markup</h3>
              <p>
                Remix components run setup once and update explicitly via{" "}
                <code>handle.update()</code>. Static catalog shelves never ship to the browser at
                all.
              </p>
              <pre class="arch-code" safe>
                {`export const CartBadge = clientEntry(
  import.meta.url,
  function CartBadge(handle: Handle<{ initialCount: number }>) {
    let count = handle.props.initialCount
    return () => <span hidden={count <= 0}>{count}</span>
  }
)`}
              </pre>
            </article>
            <article class="arch-card">
              <h3>Debounced search without hooks</h3>
              <p>
                Local closure state + standard <code>AbortController</code> + <code>on()</code>{" "}
                event listeners keep search typing under 16ms INP even on 4× throttled mobile CPUs.
              </p>
              <pre class="arch-code" safe>
                {`on('input', (event) => {
  query = event.currentTarget.value
  clearTimeout(timer)
  timer = setTimeout(() => runSearch(query), 110)
})`}
              </pre>
            </article>
          </div>
        </TabPanel>

        <TabPanel id="remix">
          <div class="arch-grid">
            <article class="arch-card">
              <h3>Inline critical CSS + deferred stylesheet</h3>
              <p>
                Above-the-fold styles inline under a per-request CSP nonce (~1.8 KB Brotli) so Cold
                FCP and LCP never wait on an external stylesheet handshake. Secondary styles load
                immutable from <code>/styles.css?v=1</code>.
              </p>
            </article>
            <article class="arch-card">
              <h3>Intent prefetching + Frame swaps</h3>
              <p>
                Hovering or pressing a link with <code>data-rmx-prefetch="intent"</code> warms the
                HTML response in memory before click, paired with Speculation Rules for full-doc
                navigations.
              </p>
            </article>
          </div>
        </TabPanel>

        <TabPanel id="sse">
          <div class="arch-flow" style="margin-bottom: 1rem;">
            <span class="arch-node">Tab A action</span>
            <span aria-hidden="true">→</span>
            <span class="arch-node">POST /api/cart/*</span>
            <span aria-hidden="true">→</span>
            <span class="arch-node arch-node--accent">live-bus + BroadcastChannel</span>
            <span aria-hidden="true">→</span>
            <span class="arch-node">Tab B badge, cart, orders &amp; wishlist</span>
          </div>
          <p class="muted">
            One lightweight <code>GET /live</code> Server-Sent Events stream plus same-browser{" "}
            <code>BroadcastChannel</code> keeps cart counts, cart line items, order history, and
            wishlist board columns synchronized across tabs without polling.
          </p>
        </TabPanel>

        <TabPanel id="server">
          <div class="arch-grid">
            <article class="arch-card">
              <h3>Real 1,008,768-row SQLite + FTS5</h3>
              <p>
                Seeded from the NextFaster catalog dump into WAL-mode SQLite with{" "}
                <code>products_fts</code> (<code>unicode61 remove_diacritics 2</code>),{" "}
                <code>mmap_size=256MB</code>, and bounded LRU caches matching StarMaster’s exact
                query boundaries.
              </p>
            </article>
            <article class="arch-card">
              <h3>Disk-cached WebP imagery</h3>
              <p>
                <code>/img/:size/:key</code> transforms original catalog photographs into immutable
                cached WebP assets at exact <code>40×40</code>, <code>48×48</code>,{" "}
                <code>96×96</code>, and <code>256×256</code> sizes with{" "}
                <code>Cache-Control: public, max-age=31536000, immutable</code>.
              </p>
            </article>
          </div>
        </TabPanel>
      </section>

      <section class="panel-card">
        <h2>Core Web Vitals comparison</h2>
        <p class="muted">Architectural levers engineered to win on cold, warm, and mobile loads.</p>
        <div class="table-scroll">
          <table class="compare-table">
            <thead>
              <tr>
                <th scope="col">Vital</th>
                <th scope="col">Reference StarMaster</th>
                <th scope="col">Remix 3 StarMaster</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>
                  <strong>LCP &amp; FCP</strong>
                </td>
                <td>Render-blocking cross-origin stylesheet (21.5 KB) before first paint</td>
                <td>Inline critical CSS (~1.8 KB br) + preloaded same-origin WebP hero</td>
              </tr>
              <tr>
                <td>
                  <strong>CLS</strong>
                </td>
                <td>Fixed media dimensions (0.0001 shift on live analytics)</td>
                <td>0.0000 across every route via explicit aspect ratios &amp; system fonts</td>
              </tr>
              <tr>
                <td>
                  <strong>INP</strong>
                </td>
                <td>Runtime attribute expression eval + SSE round-trip</td>
                <td>Direct Remix island handlers + yield-to-paint optimistic updates</td>
              </tr>
              <tr>
                <td>
                  <strong>Navigation</strong>
                </td>
                <td>Speculation Rules prefetch (full MPA reload)</td>
                <td>Intent hover + pointerdown prefetch + Remix Frame swaps</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <footer class="muted" style="font-size: .82rem; margin-top: 1rem;">
        Catalog dataset sourced from{" "}
        <a href="https://next-faster.vercel.app/" target="_blank" rel="noreferrer">
          NextFaster
        </a>{" "}
        · Reference demo:{" "}
        <a href="https://starmaster.fly.dev/" target="_blank" rel="noreferrer">
          StarMaster
        </a>{" "}
        · Framework:{" "}
        <a href="https://github.com/remix-run/remix" target="_blank" rel="noreferrer">
          Remix 3
        </a>
      </footer>
    </>
  );
}
