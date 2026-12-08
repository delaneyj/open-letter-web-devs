// Remix demo: app/actions/order/controller.tsx (place) and the order-history controller's
// refresh. Datastar requests get SSE patches of the confirmed state; plain form posts redirect.
import { Hono } from "hono";
import { orderCartPatches } from "@/components/cart/order-cart-region";
import { toastPatch } from "@/components/layout/toast";
import { orderHistoryPatch } from "@/components/orders/order-history-region";
import { getCartSummary, getUserOrders, parseOrderHistoryPage, placeOrder } from "@/data/orders";
import { type AppVariables, isRegisteredUser } from "@/lib/auth";
import { sseElementPatches } from "@/lib/datastar";
import { isDatastarRequest } from "./_shared";

export const orderRoutes = new Hono<{ Variables: AppVariables }>();

/** One page of the order history list (refresh, Prev/Next, back/forward). */
orderRoutes.get("/api/orders/history", (c) => {
  const page = parseOrderHistoryPage(c.req.query("page"));
  if (!isDatastarRequest(c)) return c.redirect(`/order-history?page=${page}`, 303);
  const user = c.get("user");
  if (!isRegisteredUser(user)) return c.text("Unauthorized", 401);
  return sseElementPatches(c, [
    orderHistoryPatch(getUserOrders(user.id, page), c.req.query("nav") === "push"),
  ]);
});

/**
 * Place Order. Datastar: the confirmed empty cart, badges at 0 and the "Order placed." toast in
 * one response. An empty cart answers with the confirmed cart and a message instead.
 */
orderRoutes.post("/order", async (c) => {
  const user = c.get("user");
  const datastar = isDatastarRequest(c);
  if (!isRegisteredUser(user))
    return datastar ? c.text("Sign in required", 401) : c.redirect("/order", 303);

  const order = placeOrder(user.id);
  if (!order) {
    if (!datastar) return c.redirect("/order", 303);
    return sseElementPatches(c, [
      ...orderCartPatches(getCartSummary(user.id).items, true, { pulse: false }),
      toastPatch({ message: "Your cart is empty." }),
    ]);
  }

  if (!datastar) return c.redirect("/order-history", 303);
  return sseElementPatches(c, [
    ...orderCartPatches([], true),
    toastPatch({
      message: "Order placed.",
      link: { href: "/order-history", label: "View order history" },
    }),
  ]);
});
