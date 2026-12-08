import type { Context } from "hono";
import type { PageModule } from "@/app/page-module";
import { getBoardColumns, type WishlistBoardColumn } from "@/data/wishlist";
import { type AppVariables, isRegisteredUser } from "@/lib/auth";
import { WishlistPage } from "./page";

type WishlistData = { isLoggedIn: boolean; columns: WishlistBoardColumn[] };

export type WishlistPageData = WishlistData;

export const wishlistModule: PageModule<WishlistData> = {
  loader: (c: Context<{ Variables: AppVariables }>) => {
    const user = c.get("user");
    const registered = isRegisteredUser(user) ? user : null;
    return { isLoggedIn: registered !== null, columns: registered ? getBoardColumns(registered.id) : [] };
  },
  meta: () => ({
    title: "Wishlist | StarMaster",
    description: "Organize products on a Trello-style wishlist board — birthdays, holidays, and more.",
    withSidebar: false,
    includeDeferredStyles: true,
  }),
  Page: (data) => WishlistPage(data),
};
