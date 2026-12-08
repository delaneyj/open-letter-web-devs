-- name: Catalog :many
SELECT c.slug,c.name,c.image,g.name AS section,g.slug AS collection FROM categories c JOIN collections g ON g.id=c.collection_id ORDER BY g.name,c.name;

-- name: Departments :many
SELECT s.slug,s.name,s.image,g.name AS section,
       (SELECT COUNT(*) FROM products p WHERE p.subcategory_slug=s.slug) AS product_count
FROM subcategories s JOIN subcollections g ON g.id=s.subcollection_id
WHERE g.category_slug=? ORDER BY g.name,s.name;

-- name: ProductCount :one
SELECT COUNT(*) AS total FROM products;

-- name: SubcategorySize :one
SELECT COUNT(*) AS total FROM products WHERE subcategory_slug=?;

-- name: ProductPage :many
SELECT slug,name,cents,image,description FROM products WHERE subcategory_slug=? ORDER BY slug LIMIT 60 OFFSET ?;

-- name: ProductsInSubcategory :many
SELECT slug,name,cents,image,description FROM products WHERE subcategory_slug=? ORDER BY slug;

-- name: SearchPrefix :many
SELECT p.slug,p.name,p.cents,p.image,p.description,p.subcategory_slug,g.category_slug FROM products p JOIN subcategories s ON s.slug=p.subcategory_slug JOIN subcollections g ON g.id=s.subcollection_id WHERE p.name LIKE ? ESCAPE '\' ORDER BY p.name COLLATE NOCASE LIMIT 5;

-- name: CartItems :many
SELECT p.slug,p.name,p.cents,p.image,p.description,c.quantity,p.subcategory_slug,g.category_slug FROM cart c JOIN products p ON p.slug=c.slug JOIN subcategories s ON s.slug=p.subcategory_slug JOIN subcollections g ON g.id=s.subcollection_id WHERE c.token=? ORDER BY p.name;

-- name: AddItem :exec
INSERT INTO cart(token,slug,quantity) VALUES(?,?,1) ON CONFLICT(token,slug) DO UPDATE SET quantity=MIN(99,quantity+1);

-- name: RemoveItem :exec
DELETE FROM cart WHERE token=? AND slug=?;

-- name: MoveCart :exec
INSERT INTO cart(token,slug,quantity)
SELECT sqlc.arg(new_token),source.slug,source.quantity FROM cart AS source WHERE source.token=sqlc.arg(old_token)
ON CONFLICT(token,slug) DO UPDATE SET quantity=MIN(99,cart.quantity+excluded.quantity);

-- name: AdjustItem :exec
UPDATE cart SET quantity=MIN(99,MAX(0,quantity+sqlc.arg(delta))) WHERE token=sqlc.arg(token) AND slug=sqlc.arg(slug);

-- name: DeleteEmptyItem :exec
DELETE FROM cart WHERE token=? AND slug=? AND quantity=0;

-- name: ClearSessionCart :exec
DELETE FROM cart WHERE token=?;

-- name: FindProduct :many
SELECT slug,name,cents,image,description,subcategory_slug FROM products WHERE slug=?;

-- name: FindAccount :many
SELECT hash FROM accounts WHERE username=?;

-- name: SessionUser :many
SELECT username FROM sessions WHERE token=?;

-- name: EndSession :exec
DELETE FROM sessions WHERE token=?;

-- name: FindSubcategory :many
SELECT s.name FROM subcategories s JOIN subcollections g ON s.subcollection_id=g.id WHERE s.slug=? AND g.category_slug=?;

-- name: SearchWords :many
SELECT p.slug,p.name,p.cents,p.image,p.description,p.subcategory_slug,g.category_slug FROM product_search f JOIN products p ON p.rowid=f.rowid JOIN subcategories s ON s.slug=p.subcategory_slug JOIN subcollections g ON g.id=s.subcollection_id WHERE f.name MATCH ? LIMIT 5;

-- name: RelatedProducts :many
SELECT slug,name,image,cents,description FROM products WHERE subcategory_slug=? AND slug != sqlc.arg(current_slug)
ORDER BY slug <= ?2,slug LIMIT 24;

-- name: ExpireAttempts :exec
DELETE FROM account_attempts WHERE attempted_at <= ?;

-- name: CountAttempts :one
SELECT COUNT(*) AS total FROM account_attempts WHERE address=? AND action=?;

-- name: RecordAttempt :exec
INSERT INTO account_attempts(address,action,attempted_at) VALUES(?,?,?);

-- name: CatalogImageSources :many
SELECT image FROM categories WHERE image <> ''
UNION SELECT image FROM subcategories WHERE image <> ''
UNION SELECT image FROM products WHERE image <> '';
