// Port of the Remix demo's app/actions/products/product-page.tsx + public/product-actions.tsx
// (body only). The ProductActions island becomes Datastar: optimistic messages via signals, the
// POSTs as commands (204); the cart badge updates over GET /live.
import { formatPrice } from "@/data/catalog";
import { Breadcrumbs } from "@/ui/breadcrumbs";
import type { ProductPageData } from "./index";

/**
 * Immediate intent (https://romshark.github.io/ux-immediate-intent/): a click only marks the
 * control aria-busy (data-indicator). The result (message, saved state, cart badge) is what the
 * server confirms; on failure the last confirmed state stays and the message says so.
 */
const failed = (signal: string, msg: string) =>
  `evt.detail.el === el && (evt.detail.type === 'error' || evt.detail.type === 'retries-failed') && ($${signal} = '${msg}', $${signal}At = Date.now())`;

/** Clear a confirmed message 3 s after the server last set it (Remix: setTimedMessage). */
const clearAfter = (signal: string) =>
  `$${signal}At && (clearTimeout(el.__t), el.__t = setTimeout(() => { $${signal} = '' }, 3000))`;

function ProductActions({ productSlug, isLoggedIn, saved }: { productSlug: string; isLoggedIn: boolean; saved: boolean }): JSX.Element {
  const addUrl = `/api/cart/add?productSlug=${encodeURIComponent(productSlug)}`;
  const signals = {
    "data-signals:_cart-msg": "''",
    "data-signals:_cart-msg-at": "0",
    "data-signals:_wish-msg": "''",
    "data-signals:_wish-msg-at": "0",
    "data-signals:_saved": saved ? "true" : "false",
  };
  return (
    <div class="product-actions" {...signals}>
      <form
        method="post"
        action={addUrl}
        data-indicator:_adding
        data-on:submit__prevent={`@post('${addUrl}')`}
        data-on:datastar-fetch__window={failed("_cartMsg", "Couldn’t add to cart. Try again.")}
      >
        <button type="submit" class="btn-primary add-to-cart-btn" aria-busy="false" data-attr:aria-busy="$_adding ? 'true' : 'false'">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
            <circle cx="9" cy="21" r="1" />
            <circle cx="20" cy="21" r="1" />
            <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
          </svg>
          <span>Add to cart</span>
        </button>
      </form>
      {isLoggedIn ? (
        <form
          method="post"
          action="/wishlist/toggle"
          data-indicator:_wish-pending
          data-on:submit__prevent="@post('/wishlist/toggle?saved=' + !$_saved, {contentType: 'form'})"
          data-on:datastar-fetch__window={failed("_wishMsg", "Couldn’t update your wishlist. Try again.")}
        >
          <input type="hidden" name="productSlug" value={productSlug} />
          <button
            id="add-to-wishlist-btn"
            type="submit"
            class={saved ? "btn-icon btn-icon--active" : "btn-icon"}
            aria-pressed={saved ? "true" : "false"}
            aria-label={saved ? "Remove from wishlist" : "Save to wishlist"}
            title={saved ? "Remove from wishlist" : "Save to wishlist"}
            data-attr:aria-busy="$_wishPending ? 'true' : false"
            data-attr:class="$_saved ? 'btn-icon btn-icon--active' : 'btn-icon'"
            data-attr:aria-pressed="$_saved ? 'true' : 'false'"
            data-attr:aria-label="$_saved ? 'Remove from wishlist' : 'Save to wishlist'"
            data-attr:title="$_saved ? 'Remove from wishlist' : 'Save to wishlist'"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill={saved ? "currentColor" : "none"} stroke="currentColor" stroke-width="2" aria-hidden="true" data-attr:fill="$_saved ? 'currentColor' : 'none'">
              <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
            </svg>
          </button>
        </form>
      ) : (
        ""
      )}
      <p id="add-to-cart-msg" class="form-msg" role="status" aria-live="polite" data-text="$_cartMsg" data-effect={clearAfter("_cartMsg")}></p>
      {isLoggedIn ? (
        <p id="add-to-wishlist-msg" class="form-msg" role="status" aria-live="polite" data-text="$_wishMsg" data-effect={clearAfter("_wishMsg")}></p>
      ) : (
        ""
      )}
    </div>
  );
}

/** <head> preload for the hero image (the page's LCP element), as the Remix demo does. */
export function HeroPreload({ imageKey }: { imageKey: string }): JSX.Element {
  return <link rel="preload" as="image" href={`/img/256/${encodeURIComponent(imageKey)}`} fetchpriority="high" />;
}

export function ProductPage({ product, related, isLoggedIn, isSaved }: ProductPageData): JSX.Element {
  const catEncoded = encodeURIComponent(product.categorySlug);
  const subHref = `/products/${catEncoded}/${encodeURIComponent(product.subcategorySlug)}`;
  return (
    <>
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: product.collectionName, href: `/${encodeURIComponent(product.collectionSlug)}` },
          { label: product.categoryName, href: `/products/${catEncoded}` },
          { label: product.subcategoryName, href: subHref },
          { label: product.name, href: `${subHref}/${encodeURIComponent(product.slug)}`, current: true },
        ]}
      />
      <div class="product-detail">
        <h1 id="main-heading" tabindex="-1" safe>
          {product.name}
        </h1>
        <div class="product-detail-main">
          <img class="product-hero" src={`/img/256/${encodeURIComponent(product.imageKey)}`} alt={product.name} width="256" height="256" loading="eager" fetchpriority="high" decoding="async" />
          <p class="product-description" safe>
            {product.description}
          </p>
        </div>

        <p class="product-price" safe>
          {formatPrice(product.priceCents)}
        </p>

        <ProductActions productSlug={product.slug} isLoggedIn={isLoggedIn} saved={isSaved} />

        {related.length > 0 ? (
          <section class="related-products" aria-labelledby="related-heading" data-ignore>
            <h2 id="related-heading">Explore more products</h2>
            <div class="product-grid">
              {related.map((item) => (
                <a
                  class="product-card"
                  href={`/products/${encodeURIComponent(item.categorySlug)}/${encodeURIComponent(item.subcategorySlug)}/${encodeURIComponent(item.slug)}`}
                >
                  <img src={`/img/48/${encodeURIComponent(item.imageKey)}`} alt="" width="48" height="48" loading="lazy" decoding="async" />
                  <div class="product-card-body">
                    <div class="product-card-name" safe>
                      {item.name}
                    </div>
                    <p class="product-card-desc" safe>
                      {item.description}
                    </p>
                    <div class="product-card-price" safe>
                      {formatPrice(item.priceCents)}
                    </div>
                  </div>
                </a>
              ))}
            </div>
          </section>
        ) : (
          ""
        )}
      </div>
    </>
  );
}
