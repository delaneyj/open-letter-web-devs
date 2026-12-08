// Port of the Remix demo's app/actions/wishlist/controller.tsx (toggle, move, createList,
// renameList, deleteList). A Datastar request is answered with the server-confirmed board (one
// SSE response: board patch + `_boardMsg`); a plain form post gets a redirect.
import type { Context } from "hono";
import { Hono } from "hono";
import { WISHLIST_BOARD_SELECTOR, WishlistBoard } from "@/components/wishlist/wishlist-board";
import {
  createBoardList,
  deleteBoardList,
  getBoardColumns,
  moveBoardItem,
  renameBoardList,
} from "@/data/wishlist";
import { addWishlistItem, isProductOnWishlist, removeWishlistItem } from "@/db/queries";
import { type AppVariables, isRegisteredUser } from "@/lib/auth";
import { sseElementPatches } from "@/lib/datastar";
import { isValidProductSlug } from "@/lib/validate";
import { isDatastarRequest } from "./_shared";

type Ctx = Context<{ Variables: AppVariables }>;

export const wishlistRoutes = new Hono<{ Variables: AppVariables }>();

function registeredUser(c: Ctx) {
  const user = c.get("user");
  return isRegisteredUser(user) ? user : null;
}

/** A field from the query string, else the form body (Datastar posts use the query). */
async function field(c: Ctx, name: string): Promise<string> {
  const q = c.req.query(name);
  if (q !== undefined) return q;
  if (!(c.req.header("Content-Type") ?? "").includes("form")) return "";
  return String((await c.req.parseBody())[name] ?? "");
}

/** The confirmed board after a change. `msg` is the Remix status line; null means it failed. */
function boardResponse(c: Ctx, userId: number, msg: string | null) {
  if (!isDatastarRequest(c)) return c.redirect("/wishlist", 303);
  if (msg === null) return c.text("Bad Request", 400);
  return sseElementPatches(
    c,
    [
      {
        html: WishlistBoard({ columns: getBoardColumns(userId), statusMsg: msg }) as string,
        mode: "outer",
        selector: WISHLIST_BOARD_SELECTOR,
      },
    ],
    {
      _boardMsg: msg,
      _wishPending: "",
      _newListName: "",
    },
  );
}

/**
 * Product page toggle (form field productSlug). Datastar sends the target state (?saved=true|false)
 * so a retry is idempotent; the no-JS form toggles. `?board=1` (the board's remove button) answers
 * with the confirmed board instead of the product page's signals.
 */
wishlistRoutes.post("/wishlist/toggle", async (c) => {
  const user = registeredUser(c);
  if (!user) return c.text("Unauthorized", 401);
  const productSlug = await field(c, "productSlug");
  if (!isValidProductSlug(productSlug)) return c.text("Bad Request", 400);
  const target = c.req.query("saved");
  const wantSaved =
    target === "true"
      ? true
      : target === "false"
        ? false
        : !isProductOnWishlist(user.id, productSlug);
  if (wantSaved) addWishlistItem(user.id, productSlug);
  else removeWishlistItem(user.id, productSlug);
  const message = wantSaved ? "Added to wishlist" : "Removed from wishlist";
  if (c.req.query("board") === "1") return boardResponse(c, user.id, message);
  if (isDatastarRequest(c)) {
    return sseElementPatches(c, [], {
      _saved: wantSaved,
      _wishMsg: message,
      _wishMsgAt: Date.now(),
    });
  }
  return c.redirect(c.req.header("Referer") ?? "/", 303);
});

wishlistRoutes.post("/wishlist/move", async (c) => {
  const user = registeredUser(c);
  if (!user) return c.text("Unauthorized", 401);
  const productSlug = await field(c, "productSlug");
  const listId = Number(await field(c, "targetListId"));
  const rawPos = await field(c, "position");
  const position = rawPos === "" ? undefined : Number(rawPos);
  const moved =
    isValidProductSlug(productSlug) &&
    Number.isInteger(listId) &&
    (position === undefined || Number.isFinite(position))
      ? moveBoardItem(user.id, productSlug, listId, position)
      : null;
  return boardResponse(c, user.id, moved ? `Moved "${moved.itemName}" to ${moved.listName}` : null);
});

wishlistRoutes.post("/wishlist/lists", async (c) => {
  const user = registeredUser(c);
  if (!user)
    return isDatastarRequest(c) ? c.text("Unauthorized", 401) : c.redirect("/wishlist", 303);
  const name = createBoardList(user.id, await field(c, "name"));
  return boardResponse(c, user.id, name === null ? null : `Created list "${name}"`);
});

wishlistRoutes.post("/wishlist/lists/rename", async (c) => {
  const user = registeredUser(c);
  if (!user) return c.text("Unauthorized", 401);
  const listId = Number(await field(c, "listId"));
  const name = Number.isInteger(listId)
    ? renameBoardList(user.id, listId, await field(c, "name"))
    : null;
  return boardResponse(c, user.id, name === null ? null : `Renamed list to "${name}"`);
});

wishlistRoutes.delete("/wishlist/lists/:listId", async (c) => {
  const user = registeredUser(c);
  if (!user) return c.text("Unauthorized", 401);
  const listId = Number(c.req.param("listId"));
  const name = Number.isInteger(listId) ? deleteBoardList(user.id, listId) : null;
  return boardResponse(c, user.id, name === null ? null : `Deleted "${name}"`);
});
