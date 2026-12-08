CREATE TABLE orders (
    id INTEGER PRIMARY KEY,
    username TEXT NOT NULL REFERENCES accounts(username),
    po_number TEXT NOT NULL UNIQUE,
    created_at REAL NOT NULL,
    total_cents INTEGER NOT NULL
);
CREATE INDEX orders_by_owner ON orders(username,id DESC);
CREATE TABLE order_items (
    id INTEGER PRIMARY KEY,
    order_id INTEGER NOT NULL REFERENCES orders(id),
    slug TEXT NOT NULL,
    name TEXT NOT NULL,
    category_slug TEXT NOT NULL,
    subcategory_slug TEXT NOT NULL,
    image TEXT NOT NULL,
    cents INTEGER NOT NULL,
    quantity INTEGER NOT NULL
);
CREATE INDEX order_items_by_order ON order_items(order_id,id);

INSERT INTO cart(token,slug,quantity)
SELECT 'account:' || sessions.username, cart.slug, MIN(99,SUM(cart.quantity))
FROM cart JOIN sessions USING(token)
GROUP BY sessions.username,cart.slug
ON CONFLICT(token,slug) DO UPDATE SET quantity=MIN(99,cart.quantity+excluded.quantity);
DELETE FROM cart WHERE token IN (SELECT token FROM sessions);
