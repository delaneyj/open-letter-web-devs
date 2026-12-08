CREATE INDEX IF NOT EXISTS products_by_subcategory ON products(subcategory_slug,slug);
CREATE INDEX IF NOT EXISTS product_names ON products(name COLLATE NOCASE);
CREATE INDEX IF NOT EXISTS subcollections_by_category ON subcollections(category_slug, name);
CREATE INDEX IF NOT EXISTS subcategories_by_subcollection ON subcategories(subcollection_id, name);
