// Port of the cart and order queries the Remix demo's order and order-history pages use
// (app/utils/cart.ts: getCartSummary, updateCartItemQuantity, placeOrder, getUserOrders), on
// tuned's SQLite schema. Rows are mapped to the Remix view shapes (CartViewItem, OrderHistoryView).
import { db } from "../db/client";
import { CART_QUANTITY_MAX, getDetailedCart, placeOrder as placeOrderRows } from "../db/queries";

export interface CartViewItem {
  productSlug: string;
  categorySlug: string;
  subcategorySlug: string;
  name: string;
  description: string;
  priceCents: number;
  imageKey: string;
  quantity: number;
}

export interface CartSummary {
  items: CartViewItem[];
  itemCount: number;
  subtotalCents: number;
}

interface OrderHistoryItem {
  id: number;
  productSlug: string;
  categorySlug: string;
  subcategorySlug: string;
  name: string;
  imageKey: string;
  priceCents: number;
  quantity: number;
}

export interface OrderHistoryView {
  id: number;
  poNumber: string;
  totalCents: number;
  itemCount: number;
  /** Epoch milliseconds (Remix stores created_at as ms). */
  createdAt: number;
  items: OrderHistoryItem[];
}

export interface PaginatedOrders {
  orders: OrderHistoryView[];
  totalCount: number;
  page: number;
  totalPages: number;
}

/** Same fallback as src/data/catalog.ts rowToProduct. */
function imageKeyFor(imageUrl: string | null, categorySlug: string | null, slug: string): string {
  return imageUrl || `${categorySlug ?? ""}-${slug}`;
}

export function summarizeCart(items: CartViewItem[]): CartSummary {
  let itemCount = 0;
  let subtotalCents = 0;
  for (const item of items) {
    itemCount += item.quantity;
    subtotalCents += item.priceCents * item.quantity;
  }
  return { items, itemCount, subtotalCents };
}

export function getCartSummary(ownerId: number | null): CartSummary {
  return summarizeCart(
    ownerId === null
      ? []
      : // Cart rows → Remix CartViewItem, oldest first (Remix orders cart rows by id ascending).
        getDetailedCart(ownerId)
          .map(
            (row): CartViewItem => ({
              productSlug: row.slug,
              categorySlug: row.category_slug ?? "",
              subcategorySlug: row.subcategory_slug,
              name: row.name,
              description: row.description,
              priceCents: Math.round(Number(row.price) * 100),
              imageKey: imageKeyFor(row.image_url, row.category_slug, row.slug),
              quantity: row.quantity,
            }),
          )
          .reverse(),
  );
}

const qDeleteCartItem = db.query(`DELETE FROM cart_items WHERE user_id = ? AND product_slug = ?`);
const qSetCartItemQuantity = db.query(
  `UPDATE cart_items SET quantity = ? WHERE user_id = ? AND product_slug = ?`,
);

/**
 * Sets a line to a target quantity (0 or less removes it); idempotent, like Remix's
 * updateCartItemQuantity. A line that is not in the cart stays absent.
 */
export function setCartItemQuantity(ownerId: number, productSlug: string, quantity: number): void {
  if (quantity <= 0) qDeleteCartItem.run(ownerId, productSlug);
  else qSetCartItemQuantity.run(Math.min(CART_QUANTITY_MAX, quantity), ownerId, productSlug);
}

/** Places the user's cart as an order; null when the cart is empty. */
export function placeOrder(userId: number): { orderId: number; poNumber: string } | null {
  if (getDetailedCart(userId).length === 0) return null;
  return placeOrderRows(userId);
}

const qCountOrders = db.query<{ n: number }, [number]>(
  `SELECT COUNT(*) AS n FROM orders WHERE user_id = ?`,
);
const qOrdersPage = db.query<
  { id: number; po_number: string; total_cents: number; created_at: string },
  [number, number, number]
>(
  `SELECT id, po_number, total_cents, created_at FROM orders WHERE user_id = ? ORDER BY created_at DESC, id DESC LIMIT ? OFFSET ?`,
);
const qOrderItems = db.query<
  {
    id: number;
    product_slug: string;
    product_name: string;
    category_slug: string;
    subcategory_slug: string;
    image_url: string | null;
    unit_price_cents: number;
    quantity: number;
  },
  [number]
>(
  `SELECT id, product_slug, product_name, category_slug, subcategory_slug, image_url, unit_price_cents, quantity
   FROM order_items WHERE order_id = ? ORDER BY id ASC`,
);

/** One page of the user's orders, newest first (Remix getUserOrders; the page is clamped). */
export function getUserOrders(userId: number, page = 1, pageSize = 5): PaginatedOrders {
  const totalCount = qCountOrders.get(userId)?.n ?? 0;
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));
  const safePage = Math.min(Math.max(1, Math.floor(page) || 1), totalPages);
  return {
    orders: qOrdersPage
      .all(userId, pageSize, (safePage - 1) * pageSize)
      .map((order): OrderHistoryView => {
        const items = qOrderItems.all(order.id).map(
          (item): OrderHistoryItem => ({
            id: item.id,
            productSlug: item.product_slug,
            categorySlug: item.category_slug,
            subcategorySlug: item.subcategory_slug,
            name: item.product_name,
            imageKey: imageKeyFor(item.image_url, item.category_slug, item.product_slug),
            priceCents: item.unit_price_cents,
            quantity: item.quantity,
          }),
        );
        // SQLite `datetime('now')` (UTC, no zone) → epoch ms.
        const iso = order.created_at.includes("T")
          ? order.created_at
          : `${order.created_at.trim().replace(" ", "T")}Z`;
        const ms = Date.parse(/[zZ]|[+-]\d{2}:?\d{2}$/.test(iso) ? iso : `${iso}Z`);
        return {
          id: order.id,
          poNumber: order.po_number,
          totalCents: order.total_cents,
          itemCount: items.reduce((n, item) => n + item.quantity, 0),
          createdAt: Number.isFinite(ms) ? ms : 0,
          items,
        };
      }),
    totalCount,
    page: safePage,
    totalPages,
  };
}

/** `?page=` as Remix parses it (non-numbers and values below 1 mean page 1). */
export function parseOrderHistoryPage(raw: string | undefined): number {
  const n = Number.parseInt(raw ?? "1", 10);
  return Number.isFinite(n) && n > 0 ? n : 1;
}
