/**
 * Storefront catalog = static generated catalog (data.gen.ts) + ACTIVE
 * admin-managed products from D1, merged at request time.
 *
 * Every read is defensive: if D1 is unavailable the storefront silently falls
 * back to the static catalog so the public site can never break.
 */

import { products as staticProducts, type Product } from "@/lib/data.gen";
import { getProduct } from "./adminProducts";
import { toStorefrontProduct } from "./adminProducts";
import { db } from "./db";

type StorefrontRow = {
  id: string;
  storefront_id: number;
  slug: string;
};

async function activeAdminRows(): Promise<StorefrontRow[]> {
  const { results } = await db()
    .prepare(
      "SELECT id, storefront_id, slug FROM admin_products WHERE status = 'active' ORDER BY storefront_id DESC",
    )
    .all<StorefrontRow>();
  return results ?? [];
}

export async function getStorefrontCatalog(): Promise<Product[]> {
  try {
    const rows = await activeAdminRows();
    if (rows.length === 0) return staticProducts;

    const extras: Product[] = [];
    for (const row of rows) {
      const full = await getProduct(row.id);
      if (full) extras.push(toStorefrontProduct(full.product, full.variants, full.images));
    }
    const byStorefrontId = new Map(staticProducts.map((p) => [p.id, p]));
    for (const e of extras) {
      if (!byStorefrontId.has(e.id)) byStorefrontId.set(e.id, e);
    }
    return [...byStorefrontId.values()].sort((a, b) => b.id - a.id);
  } catch {
    return staticProducts;
  }
}

export async function getStorefrontProductBySlug(slug: string): Promise<Product | undefined> {
  const stat = staticProducts.find((p) => p.slug === slug);
  if (stat) return stat;
  try {
    const row = await activeAdminRows().then(
      (rows) => rows.find((r) => r.slug === slug),
    );
    if (!row) return undefined;
    const full = await getProduct(row.id);
    if (!full) return undefined;
    return toStorefrontProduct(full.product, full.variants, full.images);
  } catch {
    return undefined;
  }
}