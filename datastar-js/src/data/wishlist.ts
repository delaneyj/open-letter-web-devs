// Port of the Remix demo's wishlist board queries (app/utils/cart.ts: getWishlistBoard,
// moveWishlistItem, createWishlistColumn, renameWishlistColumn, deleteWishlistColumn) onto
// tuned's tables (wishlist_columns / wishlist_items, items keyed by product slug).
import { db } from "@/db/client";
import {
  createWishlistColumn,
  getWishlistBoard,
  moveWishlistItem,
  renameWishlistColumn,
} from "@/db/queries";

export type WishlistBoardItem = {
  productSlug: string;
  listId: number;
  categorySlug: string;
  subcategorySlug: string;
  name: string;
  priceCents: number;
  imageKey: string;
};

export type WishlistBoardColumn = {
  id: number;
  name: string;
  isDefault: boolean;
  items: WishlistBoardItem[];
};

export function getBoardColumns(userId: number): WishlistBoardColumn[] {
  const board = getWishlistBoard(userId);
  // The Remix controller's `columns` shape from tuned's board rows.
  return board.columns.map((col) => ({
    id: col.id,
    name: col.title,
    isDefault: col.is_inbox === 1,
    items: board.items
      .filter((item) => item.column_id === col.id)
      .sort((a, b) => a.position - b.position)
      .map((item) => {
        const categorySlug = item.category_slug ?? "unknown";
        return {
          productSlug: item.slug,
          listId: item.column_id,
          categorySlug,
          subcategorySlug: item.subcategory_slug,
          name: item.name,
          priceCents: Math.round(Number(item.price) * 100),
          imageKey: item.image_url || `${categorySlug}-${item.slug}`,
        };
      }),
  }));
}

/** Moves an item to `targetListId` at `position` (end when undefined). Returns the item and list names. */
export function moveBoardItem(
  userId: number,
  productSlug: string,
  targetListId: number,
  position?: number,
): { itemName: string; listName: string } | null {
  const columns = getBoardColumns(userId);
  const target = columns.find((c) => c.id === targetListId);
  const item = columns.flatMap((c) => c.items).find((i) => i.productSlug === productSlug);
  if (!target || !item) return null;
  const siblings = target.items.filter((i) => i.productSlug !== productSlug).length;
  if (
    !moveWishlistItem(
      userId,
      productSlug,
      targetListId,
      position === undefined ? siblings : Math.max(0, Math.min(siblings, Math.trunc(position))),
    )
  )
    return null;
  return { itemName: item.name, listName: target.name };
}

export function createBoardList(userId: number, rawName: string): string | null {
  const name = rawName.trim().slice(0, 80);
  if (!name) return null;
  return createWishlistColumn(userId, name) == null ? null : name;
}

export function renameBoardList(userId: number, listId: number, rawName: string): string | null {
  const name = rawName.trim().slice(0, 80);
  if (!name) return null;
  return renameWishlistColumn(userId, listId, name) ? name : null;
}

const qColumn = db.query<{ id: number; title: string; is_inbox: number }, [number, number]>(
  `SELECT id, title, is_inbox FROM wishlist_columns WHERE id = ? AND user_id = ?`,
);
const qInbox = db.query<{ id: number }, [number]>(
  `SELECT id FROM wishlist_columns WHERE user_id = ? AND is_inbox = 1 LIMIT 1`,
);
const qMaxPos = db.query<{ max_pos: number | null }, [number, number]>(
  `SELECT MAX(position) AS max_pos FROM wishlist_items WHERE user_id = ? AND column_id = ?`,
);
const qColumnSlugs = db.query<{ product_slug: string }, [number, number]>(
  `SELECT product_slug FROM wishlist_items WHERE user_id = ? AND column_id = ? ORDER BY position ASC`,
);
const qSetItem = db.query(
  `UPDATE wishlist_items SET column_id = ?, position = ? WHERE user_id = ? AND product_slug = ?`,
);
const qDeleteColumn = db.query(
  `DELETE FROM wishlist_columns WHERE id = ? AND user_id = ? AND is_inbox = 0`,
);

/** Non-destructive delete (as Remix): the list's items move to the end of the default Wishlist list. */
export function deleteBoardList(userId: number, listId: number): string | null {
  const col = qColumn.get(listId, userId);
  const inbox = qInbox.get(userId);
  if (!col || col.is_inbox === 1 || !inbox) return null;
  db.transaction(() => {
    let pos = (qMaxPos.get(userId, inbox.id)?.max_pos ?? -1) + 1;
    for (const { product_slug } of qColumnSlugs.all(userId, listId))
      qSetItem.run(inbox.id, pos++, userId, product_slug);
    qDeleteColumn.run(listId, userId);
  })();
  return col.title;
}
