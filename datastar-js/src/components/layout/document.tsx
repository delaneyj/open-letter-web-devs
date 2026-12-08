// Document + layout: a Kita JSX port of the Remix 3 StarMaster demo's app/ui/document.tsx,
// app/ui/layout.tsx and the shell islands (app/actions/public/shell-islands.tsx). Same markup and CSS
// (src/ui/styles.ts); the interactive parts are Datastar data-* attributes. Where Remix adds or
// removes an element on the client, tuned renders it once and toggles `hidden`.
import { CartBadge } from "../../components/cart/cart-badge";
import type { AuthUser } from "../../lib/auth";
import { isRegisteredUser } from "../../lib/auth";
import { staticSrc } from "../../lib/cdn";
import type { Theme } from "../../lib/theme";
import { CRITICAL_STYLES } from "../../ui/styles";
import { AuthBlock } from "./islands";

export type SidebarActiveCollection = { slug: string; ariaCurrent: "page" | "location" };

// Datastar modifiers with "." are not valid JSX attribute names, so those attributes go in spreads.

export function layout(opts: {
  /** Full <title> text, as the Remix demo sets it (e.g. "Pastels | StarMaster"). */
  title?: string;
  description?: string;
  canonicalPath?: string;
  user: AuthUser | null;
  nonce: string;
  cartCount: number;
  collections: ReadonlyArray<{ slug: string; name: string }>;
  body: JSX.Element;
  withSidebar?: boolean;
  activeCollectionSlug?: string;
  activeCollectionAriaCurrent?: SidebarActiveCollection["ariaCurrent"];
  theme?: Theme;
  /** Load /styles.css render-blocking (non-catalog pages), else preload + swap after paint. */
  includeDeferredStyles?: boolean;
  /** Extra <head> markup (e.g. the product hero image preload). */
  head?: JSX.Element;
}): string {
  const theme: Theme = opts.theme ?? "system";
  const user = isRegisteredUser(opts.user) ? opts.user : null;
  const initials = user
    ? (user.username.replace(/[^a-zA-Z0-9]/g, "").slice(0, 2) || "SM").toUpperCase()
    : "";
  // The effective theme on the client: "system" follows the OS preference ($_sysDark).
  const effectiveDark = "($theme === 'system' ? $_sysDark : $theme === 'dark')";

  return (
    "<!doctype html>" +
    (
      <html
        lang="en"
        data-nonce={opts.nonce}
        style={theme === "system" ? undefined : `color-scheme: ${theme}`}
      >
        <head>
          <meta charset="utf-8" />
          <meta name="viewport" content="width=device-width, initial-scale=1" />
          <meta name="color-scheme" content={theme === "system" ? "light dark" : theme} />
          <meta
            name="description"
            content={
              opts.description ?? "Explore 1,008,768 products across 19 collections on StarMaster."
            }
          />
          <title safe>{opts.title ?? "StarMaster"}</title>
          <link rel="icon" href="/favicon.svg" type="image/svg+xml" sizes="any" />
          {/* Remix's critical CSS (a trusted constant) plus two rules of ours: transitions pause while
              the theme switches, and an in-flight command dims its control's icon after 100 ms
              (immediate intent; no change at rest). */}
          <style nonce={opts.nonce}>
            {CRITICAL_STYLES +
              "[data-theme-switching] *,[data-theme-switching] *::before,[data-theme-switching] *::after{transition:none!important}" +
              ".add-to-cart-btn>svg,.btn-icon>svg,.theme-toggle>svg{transition:opacity .3s}" +
              ".add-to-cart-btn[aria-busy=true],.btn-icon[aria-busy=true],.theme-toggle[aria-busy=true]{cursor:progress}" +
              ".add-to-cart-btn[aria-busy=true]>svg,.btn-icon[aria-busy=true]>svg,.theme-toggle[aria-busy=true]>svg{opacity:.4;transition:opacity .25s ease-in-out .1s}"}
          </style>
          {opts.includeDeferredStyles ? (
            <link rel="stylesheet" href="/styles.css?v=1" />
          ) : (
            <link
              rel="preload"
              href="/styles.css?v=1"
              as="style"
              data-init="el.rel = 'stylesheet'"
            />
          )}
          {opts.head ?? ""}
          <script type="module" src={staticSrc("datastar-rocket.js")} crossorigin=""></script>
        </head>
        {/* $theme is applied like the Remix ThemeToggle does (meta + <html> color-scheme), with
            transitions paused for the switch frame. */}
        <body
          data-signals:theme={`'${theme}'`}
          data-signals:_menu="false"
          data-effect="const r = document.documentElement; r.setAttribute('data-theme-switching', ''); document.querySelector('meta[name=color-scheme]').setAttribute('content', $theme === 'system' ? 'light dark' : $theme); r.style.colorScheme = $theme === 'system' ? '' : $theme; requestAnimationFrame(() => requestAnimationFrame(() => r.removeAttribute('data-theme-switching')))"
        >
          <a href="#main-heading" class="sr-only skip-link">
            Skip to main content
          </a>

          <header class="site-header">
            <div class="header-bar">
              <div class="header-start">
                <button
                  type="button"
                  class="header-action mobile-only"
                  aria-expanded="false"
                  aria-controls="categories-nav"
                  aria-label="Browse categories"
                  data-on:click="$_menu = !$_menu"
                  data-attr:aria-expanded="$_menu ? 'true' : 'false'"
                  data-attr:aria-label="$_menu ? 'Close categories' : 'Browse categories'"
                >
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                    aria-hidden="true"
                  >
                    <path d="M4 6h16M4 12h16M4 18h16" />
                  </svg>
                </button>
                <a href="/" class="logo">
                  <span class="logo-mark" aria-hidden="true">
                    ✦
                  </span>
                  StarMaster
                </a>
              </div>

              <div class="header-search">
                {/* Search combobox: GET /api/search answers with the results patch; arrow keys,
                    Enter and Escape behave like the Remix island. */}
                <search class="search-form">
                  <form
                    action="/api/search"
                    method="get"
                    data-signals:_search-open="false"
                    data-on:submit__prevent="const list = document.getElementById('search-dropdown-results'); const a = list.querySelector('.search-option.active') || list.querySelector('.search-option'); if (a) window.location.assign(a.href)"
                    data-on:pointerdown__window="evt.target instanceof Element && !evt.target.closest('.header-search') && $_searchOpen && (document.getElementById('search-dropdown-results').replaceChildren(), $_searchOpen = false)"
                  >
                    <label class="search-wrap" for="site-search">
                      <span class="sr-only">Search products</span>
                      <svg
                        class="search-icon"
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="2"
                        aria-hidden="true"
                      >
                        <circle cx="11" cy="11" r="8" />
                        <path d="m21 21-4.3-4.3" />
                      </svg>
                      <input
                        id="site-search"
                        class="search-input"
                        type="search"
                        name="q"
                        value=""
                        placeholder="Search SKUs, categories…"
                        autocomplete="off"
                        autocapitalize="none"
                        spellcheck="false"
                        enterkeyhint="search"
                        role="combobox"
                        aria-autocomplete="list"
                        aria-controls="search-dropdown-results"
                        aria-expanded="false"
                        aria-haspopup="listbox"
                        data-attr:aria-expanded="$_searchOpen ? 'true' : 'false'"
                        data-bind:q
                        {...{ "data-on:input__debounce.110ms": "@get('/api/search')" }}
                        data-on:keydown="const list = document.getElementById('search-dropdown-results'); if (evt.key === 'Escape') { list.replaceChildren(); $_searchOpen = false; evt.target.removeAttribute('aria-activedescendant'); return; } const items = [...list.querySelectorAll('.search-option')]; if (!items.length) return; let i = items.findIndex((el) => el.classList.contains('active')); if (evt.key === 'ArrowDown' || evt.key === 'ArrowUp') { evt.preventDefault(); i = evt.key === 'ArrowDown' ? Math.min(items.length - 1, i + 1) : Math.max(0, i <= 0 ? 0 : i - 1); items.forEach((el, k) => { el.classList.toggle('active', k === i); el.setAttribute('aria-selected', k === i ? 'true' : 'false'); }); evt.target.setAttribute('aria-activedescendant', items[i].id); items[i].scrollIntoView({ block: 'nearest' }); } else if (evt.key === 'Enter' && i >= 0) { evt.preventDefault(); window.location.assign(items[i].href); }"
                      />
                      <button
                        type="button"
                        class="search-clear"
                        aria-label="Clear search"
                        hidden
                        data-attr:hidden="!$q"
                        data-on:click="$q = ''; $_searchOpen = false; document.getElementById('search-dropdown-results').replaceChildren(); document.getElementById('site-search').focus()"
                      >
                        ✕
                      </button>
                    </label>
                    <div
                      id="search-dropdown-results"
                      class="search-results"
                      role="listbox"
                      aria-label="Search results"
                    ></div>
                  </form>
                </search>
              </div>

              <nav class="header-actions" aria-label="Account and shopping">
                <a href="/order" class="header-action" aria-label="Cart" data-no-prefetch>
                  <svg
                    width="17"
                    height="17"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                    aria-hidden="true"
                  >
                    <circle cx="9" cy="21" r="1" />
                    <circle cx="20" cy="21" r="1" />
                    <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
                  </svg>
                  <span class="header-action-label">Cart</span>
                  <CartBadge id="cart-badge" count={opts.cartCount} />
                </a>

                <a href="/wishlist" class="header-action desktop-only" data-no-prefetch>
                  <svg
                    width="17"
                    height="17"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                    aria-hidden="true"
                  >
                    <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
                  </svg>
                  <span>Wishlist</span>
                </a>

                <a href="/order-history" class="header-action desktop-only" data-no-prefetch>
                  <svg
                    width="17"
                    height="17"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                    aria-hidden="true"
                  >
                    <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
                    <rect x="8" y="2" width="8" height="4" rx="1" />
                    <path d="M9 14h6M9 18h6M9 10h6" />
                  </svg>
                  <span>Orders</span>
                </a>

                <span class="header-divider desktop-only" aria-hidden="true"></span>

                <button
                  type="button"
                  class="header-action auth-trigger"
                  popovertarget="auth-panel"
                  aria-haspopup="dialog"
                  aria-label={user ? `Account (${user.username})` : "Log in or sign up"}
                >
                  {user ? (
                    <span class="auth-avatar" aria-hidden="true" safe>
                      {initials}
                    </span>
                  ) : (
                    <>
                      <svg
                        width="17"
                        height="17"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="2"
                        aria-hidden="true"
                      >
                        <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
                        <circle cx="12" cy="7" r="4" />
                      </svg>
                      <span class="header-action-label">Log in</span>
                      <span class="desktop-only" aria-hidden="true">
                        ▾
                      </span>
                    </>
                  )}
                </button>

                <div id="auth-panel" class="auth-panel" popover="auto">
                  {user ? (
                    <div class="auth-menu">
                      <div class="auth-account-card">
                        <span class="auth-avatar auth-avatar--lg" aria-hidden="true" safe>
                          {initials}
                        </span>
                        <div>
                          <div class="auth-account-name" safe>
                            {user.username}
                          </div>
                          <div class="auth-account-sub">Signed in</div>
                        </div>
                      </div>
                      <a href="/order" class="auth-menu-link" data-no-prefetch>
                        <span>Cart</span>
                        <CartBadge id="cart-badge-auth" count={opts.cartCount} />
                      </a>
                      <a href="/wishlist" class="auth-menu-link" data-no-prefetch>
                        Wishlist
                      </a>
                      <a href="/order-history" class="auth-menu-link" data-no-prefetch>
                        Order history
                      </a>
                      <form method="post" action="/auth/logout">
                        <button type="submit" class="btn-outline" style="width: 100%;">
                          Sign out
                        </button>
                      </form>
                    </div>
                  ) : (
                    <div>
                      <AuthBlock
                        prefix="header"
                        title="Log in to StarMaster"
                        returnTo={opts.canonicalPath ?? "/"}
                      />
                      <nav class="auth-guest-nav" aria-label="Shopping shortcuts">
                        <a href="/order" class="auth-menu-link" data-no-prefetch>
                          <span>Cart</span>
                          <CartBadge id="cart-badge-auth" count={opts.cartCount} />
                        </a>
                        <a href="/wishlist" class="auth-menu-link" data-no-prefetch>
                          Wishlist
                        </a>
                        <a href="/order-history" class="auth-menu-link" data-no-prefetch>
                          Order history
                        </a>
                      </nav>
                    </div>
                  )}
                </div>
              </nav>
            </div>
          </header>

          <div
            class={opts.withSidebar !== false ? "app-shell" : "app-shell app-shell--no-sidebar"}
            data-effect="document.body.style.overflow = $_menu ? 'hidden' : ''"
            data-on:keydown__window="evt.key === 'Escape' && $_menu && ($_menu = false)"
          >
            <button
              type="button"
              id="sidebar-scrim"
              class="sidebar-scrim"
              aria-label="Close categories"
              data-attr:data-open="$_menu ? 'true' : 'false'"
              data-on:click="$_menu = false"
            ></button>
            {/* Scroll position kept under the Remix demo's storage key. */}
            <nav
              id="categories-nav"
              class="sidebar"
              aria-label="Collections"
              data-persist-scroll="starmaster:scroll:categories-nav"
              data-init="try { el.scrollTop = Number(localStorage.getItem('starmaster:scroll:categories-nav')) || 0 } catch {}"
              {...{
                "data-on:scroll__passive__debounce.100ms":
                  "try { localStorage.setItem('starmaster:scroll:categories-nav', String(el.scrollTop)) } catch {}",
              }}
              data-attr:data-open="$_menu ? 'true' : 'false'"
            >
              <h2>Collections</h2>
              <ul data-ignore>
                {opts.collections.map((col) => (
                  <li>
                    <a
                      href={`/${col.slug}`}
                      aria-current={
                        opts.activeCollectionSlug === col.slug
                          ? (opts.activeCollectionAriaCurrent ?? "location")
                          : undefined
                      }
                      safe
                    >
                      {col.name}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>

            <main id="main-content" class="main-content">
              {opts.body}
            </main>
          </div>

          <footer class="site-footer">
            <div class="footer-inner">
              <a href="/" class="footer-logo">
                <span class="logo-mark" aria-hidden="true">
                  ✦
                </span>
                StarMaster
              </a>
              <nav class="footer-links" aria-label="Site">
                <a href="/architecture">Architecture</a>
                <a href="/analytics" data-no-prefetch>
                  Analytics
                </a>
                <a
                  href="https://github.com/remix-run/remix"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="View Remix on GitHub"
                >
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    aria-hidden="true"
                  >
                    <path d="M12 .5a12 12 0 0 0-3.79 23.39c.6.11.82-.26.82-.58v-2.04c-3.34.73-4.04-1.61-4.04-1.61-.55-1.39-1.33-1.76-1.33-1.76-1.09-.74.08-.73.08-.73 1.2.09 1.84 1.24 1.84 1.24 1.07 1.83 2.81 1.3 3.49 1 .11-.78.42-1.3.76-1.6-2.67-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.12-.3-.54-1.52.12-3.18 0 0 1.01-.32 3.3 1.23a11.5 11.5 0 0 1 6 0c2.29-1.55 3.3-1.23 3.3-1.23.66 1.66.24 2.88.12 3.18.77.84 1.24 1.91 1.24 3.22 0 4.61-2.81 5.62-5.48 5.92.43.37.81 1.1.81 2.22v3.29c0 .32.22.7.82.58A12 12 0 0 0 12 .5Z" />
                  </svg>
                </a>
              </nav>
              {/* Theme toggle: posts the target theme; $theme changes when the server confirms. The
                  server knows the cookie theme but not the OS preference, so "system" renders like
                  Remix's server render (light) and the client corrects it via $_sysDark. */}
              <button
                id="theme-toggle"
                type="button"
                class="theme-toggle"
                aria-pressed={theme !== "system" ? "true" : "false"}
                aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
                data-signals:_sys-dark="window.matchMedia('(prefers-color-scheme: dark)').matches"
                data-indicator:_theme-pending
                data-attr:aria-busy="$_themePending ? 'true' : false"
                data-attr:aria-pressed="$theme !== 'system' ? 'true' : 'false'"
                data-attr:aria-label={`'Switch to ' + (${effectiveDark} ? 'light' : 'dark') + ' mode'`}
                data-on:click="const sys = $_sysDark ? 'dark' : 'light'; const cur = $theme === 'system' ? sys : $theme; const target = cur === 'dark' ? 'light' : 'dark'; @post('/theme?to=' + (target === sys ? 'system' : target))"
              >
                <svg
                  width="17"
                  height="17"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  aria-hidden="true"
                  hidden={theme !== "dark"}
                  data-attr:hidden={`!${effectiveDark}`}
                >
                  <circle cx="12" cy="12" r="4" />
                  <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
                </svg>
                <svg
                  width="17"
                  height="17"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  aria-hidden="true"
                  hidden={theme === "dark"}
                  data-attr:hidden={effectiveDark}
                >
                  <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
                </svg>
              </button>
            </div>
          </footer>

          <div id="toast-container" aria-live="polite" aria-atomic="true"></div>
        </body>
      </html>
    )
  );
}
