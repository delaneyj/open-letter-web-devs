import type { Context } from "hono";
import type { PageModule } from "@/app/page-module";
import { getUserOrders, type PaginatedOrders, parseOrderHistoryPage } from "@/data/orders";
import type { AppVariables } from "@/lib/auth";
import { isRegisteredUser } from "@/lib/auth";
import { metaDescription } from "@/lib/html";
import { OrderHistoryPage } from "./page";

/** `history` is null when signed out. */
export type OrderHistoryPageData = { history: PaginatedOrders | null };

export const orderHistoryModule: PageModule<OrderHistoryPageData> = {
  loader: (c: Context<{ Variables: AppVariables }>) => {
    const user = c.get("user");
    return {
      history: isRegisteredUser(user) ? getUserOrders(user.id, parseOrderHistoryPage(c.req.query("page"))) : null,
    };
  },
  meta: () => ({
    title: "Orders | StarMaster",
    description: metaDescription("View your past orders and purchase history on StarMaster."),
    withSidebar: false,
    includeDeferredStyles: true,
  }),
  Page: (data) => OrderHistoryPage(data),
};
