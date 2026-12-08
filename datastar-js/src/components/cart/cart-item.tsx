// One cart line of the Remix demo's OrderWorkspace island (app/actions/order/public/cart-controls.tsx).
// The island's click handlers become Datastar commands that carry the TARGET quantity (idempotent);
// while one is in flight the line's quantity buttons are disabled and the clicked control is
// aria-busy. The confirmed line (or its removal) arrives in the response.
import { formatPrice } from "../../data/catalog";
import type { CartViewItem } from "../../data/orders";

function setQuantity(slug: string, quantity: number): string {
  return `@post(${JSON.stringify(
    quantity <= 0
      ? `/api/cart/remove?productSlug=${encodeURIComponent(slug)}`
      : `/api/cart/update?productSlug=${encodeURIComponent(slug)}&quantity=${quantity}`,
  ).replace(/"/g, "'")})`;
}

export function CartItem({ item, index }: { item: CartViewItem; index: number }): JSX.Element {
  // One indicator per line: either quantity button, or remove, marks the line pending.
  const pending = `_cartLine${index}Pending`;
  const busy = { "data-indicator": pending, "data-attr:aria-busy": `$${pending} ? 'true' : false` };
  return (
    <article class="cart-item">
      <a
        href={`/products/${encodeURIComponent(item.categorySlug)}/${encodeURIComponent(item.subcategorySlug)}/${encodeURIComponent(item.productSlug)}`}
        class="cart-item-link"
      >
        <img
          src={`/img/96/${encodeURIComponent(item.imageKey)}`}
          alt={item.name}
          width="96"
          height="96"
          decoding="async"
        />
        <div>
          <h2 safe>{item.name}</h2>
          <p class="muted" safe>
            {item.description}
          </p>
        </div>
      </a>
      <div class="cart-item-controls">
        <div class="qty-group" role="group" aria-label={`Quantity for ${item.name}`}>
          <button
            type="button"
            class="qty-btn"
            aria-label={`Decrease quantity for ${item.name}`}
            {...busy}
            data-attr:disabled={`$${pending}`}
            data-on:click={setQuantity(item.productSlug, item.quantity - 1)}
          >
            −
          </button>
          <span class="qty-val" aria-live="polite" safe>
            {String(item.quantity)}
          </span>
          <button
            type="button"
            class="qty-btn"
            aria-label={`Increase quantity for ${item.name}`}
            {...busy}
            data-attr:disabled={`$${pending}`}
            data-on:click={setQuantity(item.productSlug, item.quantity + 1)}
          >
            +
          </button>
        </div>
        <div class="cart-item-pricing">
          <div>
            <div class="cart-item-unit" safe>{`${formatPrice(item.priceCents)} each`}</div>
            <div class="cart-item-line" safe>
              {formatPrice(item.priceCents * item.quantity)}
            </div>
          </div>
          <button
            type="button"
            class="btn-danger"
            aria-label={`Remove ${item.name}`}
            title={`Remove ${item.name}`}
            {...busy}
            data-on:click={setQuantity(item.productSlug, 0)}
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              aria-hidden="true"
            >
              {/* Trash icon. */}
              <path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
            </svg>
          </button>
        </div>
      </div>
    </article>
  );
}
