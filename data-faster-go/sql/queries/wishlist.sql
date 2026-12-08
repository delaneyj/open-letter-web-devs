-- name: EnsureWishlist :exec
INSERT INTO wishlist_lists(username,name,is_default) VALUES(?, 'Wishlist', 1)
ON CONFLICT DO NOTHING;

-- name: WishlistColumns :many
SELECT id,name,is_default FROM wishlist_lists WHERE username=? ORDER BY is_default DESC,id;

-- name: WishlistProducts :many
SELECT w.id,w.list_id,w.slug,p.name,p.cents,p.image,p.subcategory_slug,g.category_slug
FROM wishlist_items w JOIN products p ON p.slug=w.slug
JOIN subcategories s ON s.slug=p.subcategory_slug JOIN subcollections g ON g.id=s.subcollection_id
WHERE w.username=? ORDER BY w.position,w.id;

-- name: WishlistSaved :many
SELECT id FROM wishlist_items WHERE username=? AND slug=?;

-- name: WishlistSave :exec
INSERT INTO wishlist_items(list_id,username,slug,position)
SELECT l.id,l.username,p.slug,COALESCE((SELECT MAX(position)+1 FROM wishlist_items WHERE list_id=l.id),0)
FROM wishlist_lists l JOIN products p ON p.slug=sqlc.arg(slug)
WHERE l.username=sqlc.arg(username) AND l.is_default=1
ON CONFLICT DO NOTHING;

-- name: WishlistRemove :exec
DELETE FROM wishlist_items WHERE username=? AND slug=?;

-- name: WishlistCreate :exec
INSERT INTO wishlist_lists(username,name) VALUES(?,?);

-- name: WishlistRename :exec
UPDATE wishlist_lists SET name=sqlc.arg(name) WHERE id=sqlc.arg(id) AND username=sqlc.arg(username) AND is_default=0;

-- name: WishlistMove :exec
UPDATE wishlist_items SET list_id=sqlc.arg(target), position=sqlc.arg(position)
WHERE wishlist_items.id=sqlc.arg(id) AND wishlist_items.username=sqlc.arg(username)
AND EXISTS (SELECT 1 FROM wishlist_lists WHERE id=sqlc.arg(target) AND username=sqlc.arg(username));

-- name: WishlistDelete :exec
DELETE FROM wishlist_lists WHERE id=? AND username=? AND is_default=0;

-- name: RegisteredAccounts :one
SELECT COUNT(*) FROM accounts;
