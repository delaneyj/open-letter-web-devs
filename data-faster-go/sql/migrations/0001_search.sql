CREATE VIRTUAL TABLE product_search USING fts5(name, content='products', content_rowid='rowid');
