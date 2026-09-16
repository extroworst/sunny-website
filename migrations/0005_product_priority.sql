-- Product merchandising: priority rank + keep featured/new/bestseller flags.
-- Higher priority sorts first on the storefront (active products only).

ALTER TABLE admin_products ADD COLUMN priority INTEGER NOT NULL DEFAULT 0;

CREATE INDEX IF NOT EXISTS idx_admin_products_priority ON admin_products(priority DESC);
CREATE INDEX IF NOT EXISTS idx_admin_products_merch ON admin_products(status, is_new, bestseller, featured);
