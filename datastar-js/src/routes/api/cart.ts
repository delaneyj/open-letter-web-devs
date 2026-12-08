import type { Context } from "hono";
import { Hono } from "hono";
import { CartBadges } from "@/components/cart/cart-badge";
import { orderCartPatches } from "@/components/cart/order-cart-region";
import { type CartSummary, getCartSummary, setCartItemQuantity } from "@/data/orders";
import { addToCart, addToCartForTab, getCartCount } from "@/db/queries";
import {
  type AppVariables,
  type AuthUser,
  cartOwnerForRead,
  isRegisteredUser,
  isValidTabId,
} from "@/lib/auth";
import { sseElementPatches } from "@/lib/datastar";
import { isValidProductSlug } from "@/lib/validate";
import { isDatastarRequest } from "./_shared";

export const cartRoutes = new Hono<{ Variables: AppVariables }>();

cartRoutes.post("/api/cart/add", async (c) => {
  const productSlug = String(c.req.query("productSlug") ?? "");
  if (!isValidProductSlug(productSlug)) return c.text("Bad Request", 400);

  let cartUser: AuthUser;
  try {
    const user = c.get("user");
    if (isRegisteredUser(user)) {
      addToCart(user.id, productSlug, 1);
      cartUser = user;
    } else {
      const tabId = c.get("tabId");
      if (!isValidTabId(tabId)) throw new Error("no cart owner");
      cartUser = addToCartForTab(tabId, productSlug, 1);
    }
  } catch {
    return c.text("Bad Request", 400);
  }

  // Confirmed: the response carries the new badge count and the message.
  if (isDatastarRequest(c)) {
    return sseElementPatches(
      c,
      [CartBadges({ count: getCartCount(cartUser.id), pulse: true }) as string],
      {
        _cartMsg: "Item added to cart",
        _cartMsgAt: Date.now(),
      },
    );
  }
  return c.body(null, 204);
});

// Remix demo: app/actions/api/controller.tsx (cart, cartUpdate, cartRemove). A Datastar request
// gets the confirmed cart as patches (#order-cart-items, #order-cart-summary, #order-cart-actions
// when signed in, header badges); other requests get Remix's JSON, or a redirect to /order.

function cartResponse(
  c: Context<{ Variables: AppVariables }>,
  summary: CartSummary,
  opts: { pulse: boolean; json: Record<string, unknown> },
) {
  if (isDatastarRequest(c)) {
    return sseElementPatches(
      c,
      orderCartPatches(summary.items, isRegisteredUser(c.get("user")), { pulse: opts.pulse }),
    );
  }
  if ((c.req.header("Accept") ?? "").includes("application/json")) {
    return c.json(opts.json, 200, { "Cache-Control": "no-store" });
  }
  return c.redirect("/order", 303);
}

/** The current cart (the cart page re-reads it when its tab becomes visible again). */
cartRoutes.get("/api/cart", (c) => {
  const summary = getCartSummary(cartOwnerForRead(c)?.id ?? null);
  return cartResponse(c, summary, {
    pulse: false,
    json: {
      itemCount: summary.itemCount,
      subtotalCents: summary.subtotalCents,
      items: summary.items,
    },
  });
});

/** productSlug and quantity from the query (Datastar) or a form body. */
async function readCartTarget(
  c: Context<{ Variables: AppVariables }>,
): Promise<{ productSlug: string; quantity: number }> {
  let productSlug = c.req.query("productSlug");
  let rawQuantity = c.req.query("quantity");
  if (productSlug === undefined || rawQuantity === undefined) {
    if ((c.req.header("Content-Type") ?? "").includes("form")) {
      const body = await c.req.parseBody();
      productSlug ??= String(body.productSlug ?? "");
      rawQuantity ??= String(body.quantity ?? "");
    }
  }
  const quantity = Number.parseInt(rawQuantity ?? "0", 10);
  return { productSlug: productSlug ?? "", quantity: Number.isFinite(quantity) ? quantity : 0 };
}

/** Set a line to a target quantity (idempotent; 0 removes it). */
async function setLine(
  c: Context<{ Variables: AppVariables }>,
  productSlug: string,
  quantity: number,
) {
  if (!isValidProductSlug(productSlug)) return c.text("Bad Request", 400);
  const owner = cartOwnerForRead(c);
  if (owner) setCartItemQuantity(owner.id, productSlug, quantity);

  const summary = getCartSummary(owner?.id ?? null);
  return cartResponse(c, summary, {
    pulse: true,
    json: { ok: true, itemCount: summary.itemCount, subtotalCents: summary.subtotalCents },
  });
}

cartRoutes.post("/api/cart/update", async (c) => {
  const { productSlug, quantity } = await readCartTarget(c);
  return setLine(c, productSlug, quantity);
});

cartRoutes.post("/api/cart/remove", async (c) => {
  return setLine(c, (await readCartTarget(c)).productSlug, 0);
});
