/**
 * One-time (idempotent) promotion of the static storefront catalog into D1
 * `admin_products`, so admin and storefront share a single runtime source.
 *
 * `data.gen.ts` remains the seed definition — it is not a second live catalog.
 * After sync, all reads/writes go through D1.
 */

import { products as staticProducts } from "@/lib/data.gen";
import { db, stmt } from "./db";
import { nowIso } from "./util";

const DEFAULT_STOCK = 25;
const SEED_PREFIX = "ap_sf_";

let syncPromise: Promise<number> | null = null;

function sizeSku(storefrontId: number, size: string, index: number): string {
  const clean = size
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, "")
    .slice(0, 12);
  return `SF-${storefrontId}-${clean || "SZ"}${index}`;
}

/**
 * Ensure every static catalog product exists in admin_products (with variants
 * + images). Safe to call repeatedly — only inserts missing storefront_ids.
 * Returns how many products were inserted this call.
 */
export async function ensureCatalogSynced(): Promise<number> {
  if (!syncPromise) {
    syncPromise = runSync().finally(() => {
      // Allow a later retry if D1 was briefly unavailable.
      // Successful full sync leaves no missing rows so this is cheap.
      syncPromise = null;
    });
  }
  return syncPromise;
}

async function runSync(): Promise<number> {
  const { results } = await db()
    .prepare("SELECT storefront_id FROM admin_products")
    .all<{ storefront_id: number }>();
  const have = new Set((results ?? []).map((r) => r.storefront_id));
  const missing = staticProducts.filter((p) => !have.has(p.id));
  if (missing.length === 0) return 0;

  const now = nowIso();
  const statements: ReturnType<typeof stmt>[] = [];

  for (const p of missing) {
    const productId = `${SEED_PREFIX}${p.id}`;
    statements.push(
      stmt(
        `INSERT OR IGNORE INTO admin_products (
           id, storefront_id, name, slug, short_description, description,
           type, gender, price, mrp, colors, status, featured, is_new, bestseller,
           priority, created_at, updated_at
         ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'active', ?, ?, ?, ?, ?, ?)`,
        productId,
        p.id,
        p.name,
        p.slug,
        p.description.slice(0, 160),
        p.description,
        p.type,
        p.gender,
        p.price,
        p.mrp ?? null,
        JSON.stringify(p.colors ?? []),
        p.featured ? 1 : 0,
        p.isNew ? 1 : 0,
        p.bestseller ? 1 : 0,
        Math.max(0, Math.floor(p.priority ?? 0)),
        now,
        now,
      ),
    );

    p.sizes.forEach((size, i) => {
      statements.push(
        stmt(
          `INSERT OR IGNORE INTO admin_product_variants (
             id, product_id, size, color, sku, price, compare_at_price,
             stock, low_stock_threshold, status, created_at, updated_at
           ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 5, 'active', ?, ?)`,
          `${SEED_PREFIX}${p.id}_v${i}`,
          productId,
          size,
          null,
          sizeSku(p.id, size, i),
          p.price,
          p.mrp ?? null,
          DEFAULT_STOCK,
          now,
          now,
        ),
      );
    });

    const imgs = p.images.length > 0 ? p.images : [p.image].filter(Boolean);
    imgs.forEach((url, i) => {
      statements.push(
        stmt(
          `INSERT OR IGNORE INTO admin_product_images (
             id, product_id, url, object_key, alt_text, role, sort, is_primary, created_at
           ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          `${SEED_PREFIX}${p.id}_i${i}`,
          productId,
          url,
          null,
          p.name,
          i === 0 ? "main" : "gallery",
          i,
          i === 0 ? 1 : 0,
          now,
        ),
      );
    });
  }

  // D1 batch limit — chunk conservatively.
  const CHUNK = 40;
  for (let i = 0; i < statements.length; i += CHUNK) {
    await db().batch(statements.slice(i, i + CHUNK));
  }
  return missing.length;
}
