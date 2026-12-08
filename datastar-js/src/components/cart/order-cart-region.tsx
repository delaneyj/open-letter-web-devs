// The Remix demo's OrderWorkspace island (app/actions/order/public/cart-controls.tsx), rendered on
// the server. Its client state (lines, pending line, placing order) is server state here: each
// command (quantity, remove, place order) answers with patches for #order-cart-items,
// #order-cart-summary, #order-cart-actions (signed in only) and the header cart badges.
import type { SseElementPatch } from "../../lib/datastar";
import { formatPrice } from "../../data/catalog";
import { type CartViewItem, summarizeCart } from "../../data/orders";
import { AuthBlock } from "../layout/islands";
import { failureToastExpr } from "../layout/toast";
import { CartBadges } from "./cart-badge";
import { CartItem } from "./cart-item";

function OrderCartItems({ items }: { items: CartViewItem[] }): JSX.Element {
  return (
    <div id="order-cart-items" class="order-items">
      {items.length === 0 ? (
        <div class="empty-cart" role="status">
          <p class="muted">Your cart is empty. Add products from the catalog.</p>
          <a href="/" class="btn-outline">
            Go to home
          </a>
          <a href="/order-history" class="btn-outline" data-no-prefetch>
            View order history
          </a>
        </div>
      ) : (
        <>
          <div class="delivery-note">
            <p class="delivery-note-accent">Delivers in 2–4 weeks</p>
            <p class="muted">Need this sooner?</p>
          </div>
          {items.map((item, index) => (
            <CartItem item={item} index={index} />
          ))}
        </>
      )}
    </div>
  );
}

function OrderCartSummary({ subtotalCents }: { subtotalCents: number }): JSX.Element {
  return (
    <div id="order-cart-summary" class="summary-box">
      <p class="summary-total">
        <span>Merchandise</span>
        <span id="order-subtotal-amount" safe>
          {formatPrice(subtotalCents)}
        </span>
      </p>
      <p class="muted">Demo checkout. Shipping and tax are not calculated.</p>
    </div>
  );
}

const isFailure = "(evt.detail.type === 'error' || evt.detail.type === 'retries-failed')";

/**
 * Place Order posts the form: Datastar sends it as a command (the button shows "Placing Order…"
 * until the server answers); without JS it is a plain POST /order that redirects to the history.
 */
function OrderCartActions({
  isLoggedIn,
  hasItems,
}: {
  isLoggedIn: boolean;
  hasItems: boolean;
}): JSX.Element {
  return (
    <div id="order-cart-actions">
      {!isLoggedIn ? (
        <div class="summary-box">
          <AuthBlock prefix="order" title="Log in to place an order" returnTo="/order" />
        </div>
      ) : hasItems ? (
        <div class="summary-box">
          <form
            method="post"
            action="/order"
            data-indicator:_placing-order
            data-on:submit__prevent="@post('/order')"
            data-on:datastar-fetch__window={`${isFailure} && evt.detail.el === el && ${failureToastExpr("Couldn’t place your order. Try again.")}`}
          >
            <button
              id="place-order-btn"
              type="submit"
              class="btn-primary"
              style="width: 100%"
              data-attr:disabled="$_placingOrder"
              data-attr:aria-busy="$_placingOrder ? 'true' : false"
              data-text="$_placingOrder ? 'Placing Order…' : 'Place Order'"
            >
              Place Order
            </button>
          </form>
        </div>
      ) : (
        ""
      )}
    </div>
  );
}

export function OrderWorkspace({
  items,
  isLoggedIn,
}: {
  items: CartViewItem[];
  isLoggedIn: boolean;
}): JSX.Element {
  return (
    <div
      id="order-cart-region"
      class="order-grid"
      data-on:datastar-fetch__window={`${isFailure} && evt.detail.el.tagName === 'BUTTON' && el.contains(evt.detail.el) && ${failureToastExpr("Couldn’t update your cart. Try again.")}`}
      data-on:visibilitychange__window="document.visibilityState === 'visible' && @get('/api/cart')"
    >
      <OrderCartItems items={items} />
      <aside class="order-summary">
        <OrderCartSummary subtotalCents={summarizeCart(items).subtotalCents} />
        <OrderCartActions isLoggedIn={isLoggedIn} hasItems={items.length > 0} />
      </aside>
    </div>
  );
}

/**
 * The confirmed cart after a command. Guests get no #order-cart-actions patch: it holds the
 * login form, which a cart change must not reset.
 */
export function orderCartPatches(
  items: CartViewItem[],
  isLoggedIn: boolean,
  opts?: { badges?: boolean; pulse?: boolean },
): SseElementPatch[] {
  const summary = summarizeCart(items);
  const patches: SseElementPatch[] = [
    OrderCartItems({ items }) as string,
    OrderCartSummary({ subtotalCents: summary.subtotalCents }) as string,
  ];
  if (isLoggedIn)
    patches.push(OrderCartActions({ isLoggedIn, hasItems: items.length > 0 }) as string);
  if (opts?.badges !== false)
    patches.push(CartBadges({ count: summary.itemCount, pulse: opts?.pulse ?? true }) as string);
  return patches;
}
