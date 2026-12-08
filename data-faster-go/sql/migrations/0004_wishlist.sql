CREATE TABLE wishlist_lists (
    id INTEGER PRIMARY KEY,
    username TEXT NOT NULL REFERENCES accounts(username),
    name TEXT NOT NULL,
    is_default INTEGER NOT NULL DEFAULT 0
);
CREATE UNIQUE INDEX wishlist_default ON wishlist_lists(username) WHERE is_default=1;
CREATE INDEX wishlist_owner ON wishlist_lists(username,id);
CREATE TABLE wishlist_items (
    id INTEGER PRIMARY KEY,
    list_id INTEGER NOT NULL REFERENCES wishlist_lists(id),
    username TEXT NOT NULL REFERENCES accounts(username),
    slug TEXT NOT NULL REFERENCES products(slug),
    position INTEGER NOT NULL,
    UNIQUE(username,slug)
);
CREATE INDEX wishlist_order ON wishlist_items(list_id,position,id);
INSERT INTO wishlist_lists(username,name,is_default) SELECT username,'Wishlist',1 FROM accounts;
