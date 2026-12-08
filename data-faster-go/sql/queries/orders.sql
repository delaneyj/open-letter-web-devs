-- name: NewOrder :one
INSERT INTO orders(username,po_number,created_at,total_cents) VALUES(?,?,?,?) RETURNING id;

-- name: SnapshotOrderItems :exec
INSERT INTO order_items(order_id,slug,name,category_slug,subcategory_slug,image,cents,quantity)
SELECT sqlc.arg(order_id),p.slug,p.name,g.category_slug,p.subcategory_slug,p.image,p.cents,c.quantity
FROM cart c JOIN products p ON p.slug=c.slug
JOIN subcategories s ON s.slug=p.subcategory_slug JOIN subcollections g ON g.id=s.subcollection_id
WHERE c.token=sqlc.arg(token) ORDER BY p.name,p.slug;

-- name: CountUserOrders :one
SELECT COUNT(*) FROM orders WHERE username=?;

-- name: OrderHistory :many
WITH selected AS (
    SELECT id,po_number,created_at,total_cents FROM orders WHERE username=?
    ORDER BY id DESC LIMIT ? OFFSET ?
)
SELECT o.id AS order_id,o.po_number,o.created_at,o.total_cents,i.slug,i.name,i.category_slug,i.subcategory_slug,i.image,i.cents,i.quantity
FROM selected o JOIN order_items i ON i.order_id=o.id ORDER BY o.id DESC,i.id;
