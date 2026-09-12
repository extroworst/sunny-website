-- Sunny Footwear -- Admin Portal schema
-- Run once: wrangler d1 execute sunny-footwear-auth --file=./migrations/0002_admin_portal.sql
-- Local:  wrangler d1 execute sunny-footwear-auth --local --file=./migrations/0002_admin_portal.sql
-- Must be applied AFTER 0001_create_users.sql

-- ---------------------------------------------------------------------------
-- Roles & account status on existing users table
-- ---------------------------------------------------------------------------
ALTER TABLE users ADD COLUMN role TEXT NOT NULL DEFAULT 'CUSTOMER';
ALTER TABLE users ADD COLUMN is_active INTEGER NOT NULL DEFAULT 1;

-- ---------------------------------------------------------------------------
-- Categories (single taxonomy: gender + type string used by the storefront)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS categories (
  id         TEXT PRIMARY KEY,
  name       TEXT NOT NULL,
  slug       TEXT NOT NULL UNIQUE,
  gender     TEXT,
  sort       INTEGER NOT NULL DEFAULT 0,
  status     TEXT NOT NULL DEFAULT 'active',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

-- Seed the existing storefront taxonomy (gender + type) as categories.
INSERT OR IGNORE INTO categories (id, name, slug, gender, sort, status, created_at, updated_at) VALUES
  ('cat_men',        'Men',              'men',        'Men',   1,  'active', strftime('%Y-%m-%dT%H:%M:%fZ','now'), strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  ('cat_women',      'Women',            'women',      'Women', 2,  'active', strftime('%Y-%m-%dT%H:%M:%fZ','now'), strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  ('cat_kids',       'Kids',             'kids',       'Kids',  3,  'active', strftime('%Y-%m-%dT%H:%M:%fZ','now'), strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  ('cat_men_shoes',  'Men Shoes',        'men-shoes',         'Men',  10, 'active', strftime('%Y-%m-%dT%H:%M:%fZ','now'), strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  ('cat_men_flip',   'Men Flip-flops',   'men-flip-flops',    'Men',  11, 'active', strftime('%Y-%m-%dT%H:%M:%fZ','now'), strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  ('cat_men_slider', 'Men Sliders',      'men-sliders',       'Men',  12, 'active', strftime('%Y-%m-%dT%H:%M:%fZ','now'), strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  ('cat_women_shoes',  'Women Shoes',    'women-shoes',       'Women', 20, 'active', strftime('%Y-%m-%dT%H:%M:%fZ','now'), strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  ('cat_women_flip',   'Women Flip-flops', 'women-flip-flops','Women', 21, 'active', strftime('%Y-%m-%dT%H:%M:%fZ','now'), strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  ('cat_women_slider', 'Women Sliders',  'women-sliders',     'Women', 22, 'active', strftime('%Y-%m-%dT%H:%M:%fZ','now'), strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  ('cat_kids_shoes',  'Kids Shoes',          'kids-shoes',           'Kids', 30, 'active', strftime('%Y-%m-%dT%H:%M:%fZ','now'), strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  ('cat_kids_flip',   'Kids Flip-flops',     'kids-flip-flops',      'Kids', 31, 'active', strftime('%Y-%m-%dT%H:%M:%fZ','now'), strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  ('cat_kids_slider', 'Kids Sliders',        'kids-sliders',         'Kids', 32, 'active', strftime('%Y-%m-%dT%H:%M:%fZ','now'), strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  ('cat_kids_crocs',  'Kids Crocs',          'kids-crocs',           'Kids', 33, 'active', strftime('%Y-%m-%dT%H:%M:%fZ','now'), strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  ('cat_kids_boys',   'Boys School Shoes',   'kids-boys-school',     'Kids', 34, 'active', strftime('%Y-%m-%dT%H:%M:%fZ','now'), strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  ('cat_kids_girls',  'Girls School Shoes',  'kids-girls-school',    'Kids', 35, 'active', strftime('%Y-%m-%dT%H:%M:%fZ','now'), strftime('%Y-%m-%dT%H:%M:%fZ','now'));

-- ---------------------------------------------------------------------------
-- Admin-managed products (the live storefront catalog extension)
-- storefront_id: integer used by the public Product contract (cart/wishlist keys)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS admin_products (
  id               TEXT PRIMARY KEY,
  storefront_id    INTEGER NOT NULL UNIQUE,
  name             TEXT NOT NULL,
  slug             TEXT NOT NULL UNIQUE,
  short_description TEXT,
  description      TEXT,
  type             TEXT NOT NULL,
  gender           TEXT NOT NULL,
  price            INTEGER NOT NULL DEFAULT 0,
  mrp              INTEGER,
  colors           TEXT NOT NULL DEFAULT '[]',
  status           TEXT NOT NULL DEFAULT 'draft',
  featured         INTEGER NOT NULL DEFAULT 0,
  is_new           INTEGER NOT NULL DEFAULT 0,
  bestseller       INTEGER NOT NULL DEFAULT 0,
  created_at       TEXT NOT NULL,
  updated_at       TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_admin_products_status ON admin_products(status);
CREATE INDEX IF NOT EXISTS idx_admin_products_slug   ON admin_products(slug);

CREATE TABLE IF NOT EXISTS admin_product_variants (
  id                 TEXT PRIMARY KEY,
  product_id         TEXT NOT NULL,
  size               TEXT NOT NULL,
  color              TEXT,
  sku                TEXT NOT NULL UNIQUE,
  price              INTEGER NOT NULL,
  compare_at_price   INTEGER,
  stock              INTEGER NOT NULL DEFAULT 0,
  low_stock_threshold INTEGER NOT NULL DEFAULT 5,
  status             TEXT NOT NULL DEFAULT 'active',
  created_at         TEXT NOT NULL,
  updated_at         TEXT NOT NULL,
  UNIQUE(product_id, size, color)
);
CREATE INDEX IF NOT EXISTS idx_variants_product ON admin_product_variants(product_id);
CREATE INDEX IF NOT EXISTS idx_variants_sku     ON admin_product_variants(sku);

CREATE TABLE IF NOT EXISTS admin_product_images (
  id         TEXT PRIMARY KEY,
  product_id TEXT NOT NULL,
  url        TEXT NOT NULL,
  role       TEXT NOT NULL DEFAULT 'main',
  sort       INTEGER NOT NULL DEFAULT 0,
  is_primary INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_images_product ON admin_product_images(product_id);

-- ---------------------------------------------------------------------------
-- Inventory movement audit trail
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS inventory_movements (
  id             TEXT PRIMARY KEY,
  product_id     TEXT NOT NULL,
  variant_id     TEXT NOT NULL,
  change         INTEGER NOT NULL,
  previous_stock INTEGER NOT NULL,
  new_stock      INTEGER NOT NULL,
  reason         TEXT NOT NULL,
  admin_id       TEXT,
  admin_email    TEXT,
  created_at     TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_movements_variant ON inventory_movements(variant_id);
CREATE INDEX IF NOT EXISTS idx_movements_created ON inventory_movements(created_at);

-- ---------------------------------------------------------------------------
-- Orders (Phase-3 ready: payment + fulfillment are separate from totals)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS orders (
  id                 TEXT PRIMARY KEY,
  order_id           TEXT NOT NULL UNIQUE,
  customer           TEXT NOT NULL,
  shipping_address   TEXT NOT NULL,
  items              TEXT NOT NULL,
  subtotal           INTEGER NOT NULL,
  shipping           INTEGER NOT NULL DEFAULT 0,
  discount           INTEGER NOT NULL DEFAULT 0,
  total              INTEGER NOT NULL,
  currency           TEXT NOT NULL DEFAULT 'INR',
  payment_status     TEXT NOT NULL DEFAULT 'pending',
  fulfillment_status TEXT NOT NULL DEFAULT 'pending',
  tracking_id        TEXT,
  tracking_url       TEXT,
  courier            TEXT,
  customer_user_id   TEXT,
  customer_email     TEXT,
  notes              TEXT,
  created_at         TEXT NOT NULL,
  updated_at         TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_orders_email  ON orders(customer_email);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(payment_status);
CREATE INDEX IF NOT EXISTS idx_orders_created ON orders(created_at);

-- ---------------------------------------------------------------------------
-- Discounts / promotions
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS discounts (
  id          TEXT PRIMARY KEY,
  code        TEXT NOT NULL UNIQUE,
  type        TEXT NOT NULL,
  value       INTEGER NOT NULL,
  active      INTEGER NOT NULL DEFAULT 1,
  starts_at   TEXT,
  ends_at     TEXT,
  min_order   INTEGER,
  usage_limit INTEGER,
  usage_count INTEGER NOT NULL DEFAULT 0,
  created_at  TEXT NOT NULL,
  updated_at  TEXT NOT NULL
);

-- ---------------------------------------------------------------------------
-- API secret keys (hashed only; raw secret shown once)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS api_keys (
  id          TEXT PRIMARY KEY,
  name        TEXT NOT NULL,
  description TEXT,
  key_prefix  TEXT NOT NULL,
  key_hash    TEXT NOT NULL,
  scopes      TEXT NOT NULL DEFAULT '[]',
  created_by  TEXT,
  created_at  TEXT NOT NULL,
  expires_at  TEXT,
  revoked_at  TEXT,
  last_used_at TEXT
);

-- ---------------------------------------------------------------------------
-- Admin audit log
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS audit_logs (
  id          TEXT PRIMARY KEY,
  admin_id    TEXT,
  admin_email TEXT,
  action      TEXT NOT NULL,
  resource    TEXT NOT NULL,
  resource_id TEXT,
  detail      TEXT,
  created_at  TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_audit_created ON audit_logs(created_at);
CREATE INDEX IF NOT EXISTS idx_audit_admin   ON audit_logs(admin_email);

-- ---------------------------------------------------------------------------
-- Store settings (key/value)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS settings (
  key        TEXT PRIMARY KEY,
  value      TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

INSERT OR IGNORE INTO settings (key, value, updated_at) VALUES
  ('store.name',              'Sunny Footwear',              strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  ('store.support_email',     'hello@sunnyfootwear.in',      strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  ('store.support_phone',     '',                            strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  ('store.whatsapp',          '',                            strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  ('store.currency',          'INR',                         strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  ('store.default_low_stock', '5',                           strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  ('store.status',            'open',                        strftime('%Y-%m-%dT%H:%M:%fZ','now'));