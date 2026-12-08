// The Remix demo's OrderHistoryLive island (app/actions/order-history/public/order-history-live.tsx),
// rendered on the server. Remix re-fetches the list when its global live stream reports a new
// order; here the list is re-fetched (one GET, answered with this element) when the tab becomes
// visible again, and the Prev/Next links page with one GET each instead of a full navigation.
// Without JS the links are plain page loads, as in Remix.
import { escapeHtml } from "@kitajs/html";
import { formatPrice } from "../../data/catalog";
import type { PaginatedOrders } from "../../data/orders";
import type { SseElementPatch } from "../../lib/datastar";
import { failureToastExpr } from "../layout/toast";

const historyUrl = (page: number, push: boolean) =>
  `/api/orders/history?page=${page}${push ? "&nav=push" : ""}`;

/** Prev/Next: plain links; with Datastar one GET that answers with the confirmed page. */
function PageLink({ page, label }: { page: number; label: string }): JSX.Element {
  return (
    <a
      href={`/order-history?page=${page}`}
      class="btn-outline"
      data-no-prefetch
      data-indicator:_history-loading
      data-attr:aria-busy="$_historyLoading ? 'true' : false"
      data-on:click__prevent={`@get('${historyUrl(page, true)}')`}
      safe
    >
      {label}
    </a>
  );
}

export function OrderHistoryLive({
  orders,
  totalCount,
  page,
  totalPages,
  pushed = false,
}: PaginatedOrders & { pushed?: boolean }): JSX.Element {
  return (
    <div
      data-on:visibilitychange__window={`document.visibilityState === 'visible' && @get('${historyUrl(page, false)}')`}
      data-on:popstate__window={`@get('/api/orders/history?page=' + (Number.parseInt(new URLSearchParams(location.search).get('page') ?? '1', 10) || 1))`}
      data-on:datastar-fetch__window={`(evt.detail.type === 'error' || evt.detail.type === 'retries-failed') && evt.detail.el.tagName === 'A' && el.contains(evt.detail.el) && ${failureToastExpr("Couldn’t load that page of orders. Try again.")}`}
      {...(pushed
        ? {
            "data-init": `history.pushState(null, '', '/order-history?page=${page}'); window.scrollTo(0, 0)`,
          }
        : {})}
    >
      <p id="order-history-lede" class="muted" style="margin-bottom: 1.1rem" safe>
        {totalCount === 0
          ? "Your placed orders will show up here."
          : totalCount === 1
            ? "1 previous order"
            : `${totalCount.toLocaleString("en-US")} previous orders`}
      </p>

      {orders.length === 0 ? (
        <div class="empty-cart">
          <p>
            <strong>No orders yet</strong>
          </p>
          <p class="muted">When you place an order from the cart, it will appear here.</p>
          <a href="/order" class="btn-outline" data-no-prefetch>
            Go to cart
          </a>
        </div>
      ) : (
        <div id="order-history-region">
          {orders.map((order, idx) => (
            <details class="history-order-disclosure" open={idx === 0}>
              <summary class="history-order-summary">
                <div class="history-order-meta">
                  <span class="history-chevron" aria-hidden="true">
                    ▸
                  </span>
                  <strong safe>{`Order #${order.id}`}</strong>
                  <span class="subcategory-meta" safe>
                    PO {order.poNumber}
                  </span>
                  <span class="muted" safe>
                    {`${order.itemCount} ${order.itemCount === 1 ? "item" : "items"}`}
                  </span>
                </div>
                <div class="history-order-meta">
                  {/* Remix formats in the browser's locale and time zone; the server renders en-US UTC until then. */}
                  <time
                    datetime={new Date(order.createdAt).toISOString()}
                    class="muted"
                    safe
                    data-text={`new Date(${order.createdAt}).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })`}
                  >
                    {new Date(order.createdAt).toLocaleString("en-US", {
                      dateStyle: "medium",
                      timeStyle: "short",
                      timeZone: "UTC",
                    })}
                  </time>
                  <strong safe>{formatPrice(order.totalCents)}</strong>
                </div>
              </summary>
              <ul class="history-order-items">
                {order.items.map((item) => (
                  <li class="history-order-item">
                    <img
                      src={`/img/96/${encodeURIComponent(item.imageKey || item.productSlug)}`}
                      alt=""
                      width="72"
                      height="72"
                      decoding="async"
                    />
                    <div>
                      <h3>
                        <a
                          href={`/products/${encodeURIComponent(item.categorySlug)}/${encodeURIComponent(item.subcategorySlug)}/${encodeURIComponent(item.productSlug)}`}
                          safe
                        >
                          {item.name}
                        </a>
                      </h3>
                    </div>
                    <dl class="history-item-dl">
                      <div>
                        <dt>Qty</dt>
                        <dd>{item.quantity}</dd>
                      </div>
                      <div>
                        <dt>Line total</dt>
                        <dd>
                          {escapeHtml(`${formatPrice(item.priceCents * item.quantity)} `)}
                          <span class="muted" safe>{`@ ${formatPrice(item.priceCents)}`}</span>
                        </dd>
                      </div>
                    </dl>
                  </li>
                ))}
              </ul>
            </details>
          ))}

          {totalPages > 1 ? (
            <nav class="pagination" aria-label="Order history pagination">
              {page > 1 ? <PageLink page={page - 1} label="Prev" /> : ""}
              <span class="muted" safe>
                {`Page ${page} of ${totalPages}`}
              </span>
              {page < totalPages ? <PageLink page={page + 1} label="Next" /> : ""}
            </nav>
          ) : (
            ""
          )}
        </div>
      )}
    </div>
  );
}

export function orderHistoryPatch(view: PaginatedOrders, pushed = false): SseElementPatch {
  // The island root has no id in Remix; patches find it by position.
  return {
    html: OrderHistoryLive({ ...view, pushed }) as string,
    mode: "outer",
    selector: ".order-page > .page-heading + div",
  };
}
