import type { Context } from "hono";
import type { PageModule } from "@/app/page-module";
import { cartOwnerFromContext } from "@/app/page-response";
import { type CartViewItem, getCartSummary } from "@/data/orders";
import type { AppVariables } from "@/lib/auth";
import { isRegisteredUser } from "@/lib/auth";
import { metaDescription } from "@/lib/html";
import { OrderPage } from "./page";

export type OrderPageData = { items: CartViewItem[]; isLoggedIn: boolean };

export const orderModule: PageModule<OrderPageData> = {
  loader: (c: Context<{ Variables: AppVariables }>) => ({
    items: getCartSummary(cartOwnerFromContext(c)?.id ?? null).items,
    isLoggedIn: isRegisteredUser(c.get("user")),
  }),
  meta: () => ({
    title: "Cart | StarMaster",
    description: metaDescription("Review items in your cart and check out on StarMaster."),
    withSidebar: false,
    includeDeferredStyles: true,
  }),
  Page: (data) => OrderPage(data),
};
