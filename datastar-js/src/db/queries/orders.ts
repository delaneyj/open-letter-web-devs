import { db } from "../client";
import { clearCart, getDetailedCart } from "./cart";

const qInsertOrder = db.query<{ id: number }, [string, number, number]>(
  `INSERT INTO orders(po_number, user_id, total_cents) VALUES(?, ?, ?)
   RETURNING id`,
);

const qInsertOrderItem = db.query(
  `INSERT INTO order_items(
     order_id, product_slug, product_name, category_slug, subcategory_slug,
     image_url, unit_price_cents, quantity
   ) VALUES(?, ?, ?, ?, ?, ?, ?, ?)`,
);

export function placeOrder(userId: number): {
  poNumber: string;
  orderId: number;
} {
  const cart = getDetailedCart(userId);
  if (cart.length === 0) {
    throw new Error("Cart is empty");
  }

  const date = new Date();
  // PO-<yyyymmdd>-<4 random chars>
  const poNumber = `PO-${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, "0")}${String(date.getDate()).padStart(2, "0")}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;

  const orderId = db.transaction(() => {
    const order = qInsertOrder.get(
      poNumber,
      userId,
      cart.reduce((sum, item) => sum + Math.round(item.price * 100) * item.quantity, 0),
    );
    if (!order) throw new Error("Failed to create order");

    for (const item of cart) {
      qInsertOrderItem.run(
        order.id,
        item.slug,
        item.name,
        item.category_slug ?? "",
        item.subcategory_slug,
        item.image_url,
        Math.round(item.price * 100),
        item.quantity,
      );
    }

    clearCart(userId);
    return order.id;
  })();
  return { poNumber, orderId };
}
