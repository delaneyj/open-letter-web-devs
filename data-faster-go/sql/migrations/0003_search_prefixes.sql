DROP TABLE product_search;
CREATE VIRTUAL TABLE product_search USING fts5(
    name,
    content='products',
    content_rowid='rowid',
    detail=column,
    columnsize=0,
    prefix='1 2 3 4 5 6'
);

-- Upgrade populated catalogs here. New catalogs build the index after import.
INSERT INTO product_search(product_search)
SELECT 'rebuild' WHERE EXISTS (SELECT 1 FROM products);
INSERT INTO product_search(product_search)
SELECT 'optimize' WHERE EXISTS (SELECT 1 FROM products);
