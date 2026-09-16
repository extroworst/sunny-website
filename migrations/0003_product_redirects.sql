-- Sunny Footwear -- Slug redirects for admin-managed products
-- Run once: wrangler d1 execute sunny-footwear-auth --file=./migrations/0003_product_redirects.sql
-- Local:  wrangler d1 execute sunny-footwear-auth --local --file=./migrations/0003_product_redirects.sql
-- Must be applied AFTER 0002_admin_portal.sql

-- ---------------------------------------------------------------------------
-- Public product URLs are slug-based. When an admin renames a published
-- product, its old slug is preserved here so existing links/bookmarks keep
-- resolving to the (updated) product. The storefront follows these chains at
-- read time; nothing is hard-deleted.
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS product_redirects (
  id         TEXT PRIMARY KEY,
  from_slug  TEXT NOT NULL UNIQUE,
  to_slug    TEXT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_redirects_from ON product_redirects(from_slug);
CREATE INDEX IF NOT EXISTS idx_redirects_to   ON product_redirects(to_slug);