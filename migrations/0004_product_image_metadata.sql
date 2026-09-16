-- 0004: Product image metadata (object key + alt text).
-- Introduced with the centralized storage abstraction (src/lib/server/storage.ts).
-- object_key stores the storage object key (e.g. products/2026/09/pimg_....jpg)
-- so URL storage is never the source of truth; alt_text supports accessibility.
-- Safe on both fresh and existing databases (idempotent ADD COLUMN guards).

ALTER TABLE admin_product_images ADD COLUMN object_key TEXT;
ALTER TABLE admin_product_images ADD COLUMN alt_text TEXT NOT NULL DEFAULT '';