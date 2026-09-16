/**
 * Storefront catalog — single source of truth is D1 `admin_products`
 * (seeded from data.gen.ts via ensureCatalogSynced).
 *
 * Visibility:
 * - active → listed on shop/search/home
 * - draft / archived / out_of_stock (as status) → hidden from normal storefront
 *
 * Falls back to the static seed only when D1 is unavailable.
 */

import { products as staticProducts, type Product } from "@/lib/data.gen";
import { getProduct, toStorefrontProduct } from "./adminProducts";
import { ensureCatalogSynced } from "./catalogSync";
import { db } from "./db";
import { searchProducts } from "@/lib/products";

type StorefrontRow = {
  id: string;
  storefront_id: number;
  slug: string;
  status: string;
};

/** Canonical storefront sort for merchandising. */
export function sortCatalog(products: Product[]): Product[] {
  return [...products].sort((a, b) => {
    const pa = a.priority ?? 0;
    const pb = b.priority ?? 0;
    if (pb !== pa) return pb - pa;
    if (Number(b.isNew) !== Number(a.isNew)) return Number(b.isNew) - Number(a.isNew);
    if (Number(b.bestseller) !== Number(a.bestseller)) {
      return Number(b.bestseller) - Number(a.bestseller);
    }
    return b.id - a.id;
  });
}

async function loadAdminRows(statusFilter?: "active"): Promise<StorefrontRow[]> {
  const sql =
    statusFilter === "active"
      ? "SELECT id, storefront_id, slug, status FROM admin_products WHERE status = 'active' ORDER BY COALESCE(priority,0) DESC, storefront_id DESC"
      : "SELECT id, storefront_id, slug, status FROM admin_products";
  const { results } = await db().prepare(sql).all<StorefrontRow>();
  return results ?? [];
}

export async function getStorefrontCatalog(): Promise<Product[]> {
  try {
    await ensureCatalogSynced();
    const rows = await loadAdminRows("active");
    const products: Product[] = [];
    for (const row of rows) {
      const full = await getProduct(row.id);
      if (full) products.push(toStorefrontProduct(full.product, full.variants, full.images));
    }
    return sortCatalog(products);
  } catch {
    return sortCatalog(staticProducts);
  }
}

export async function getStorefrontProductBySlug(slug: string): Promise<Product | undefined> {
  try {
    await ensureCatalogSynced();
    const row = await db()
      .prepare("SELECT id, storefront_id, slug, status FROM admin_products WHERE slug = ?")
      .bind(slug)
      .first<StorefrontRow>();
    if (row) {
      // Archived / draft products must not appear on the public storefront,
      // even if they still exist in the static seed file.
      if (row.status !== "active") return undefined;
      const full = await getProduct(row.id);
      if (full) return toStorefrontProduct(full.product, full.variants, full.images);
      return undefined;
    }
  } catch {
    // fall through
  }

  const stat = staticProducts.find((p) => p.slug === slug);
  if (stat) return stat;
  return resolveRedirect(slug);
}

async function resolveRedirect(slug: string): Promise<Product | undefined> {
  let current = slug;
  const visited = new Set<string>();
  try {
    while (!visited.has(current)) {
      visited.add(current);
      const redirect = await db()
        .prepare("SELECT to_slug FROM product_redirects WHERE from_slug = ?")
        .bind(current)
        .first<{ to_slug: string }>();
      if (!redirect) return undefined;
      const target = redirect.to_slug;
      if (target === current) return undefined;
      const row = await db()
        .prepare("SELECT id, status FROM admin_products WHERE slug = ?")
        .bind(target)
        .first<{ id: string; status: string }>();
      if (row) {
        if (row.status !== "active") return undefined;
        const full = await getProduct(row.id);
        return full ? toStorefrontProduct(full.product, full.variants, full.images) : undefined;
      }
      current = target;
    }
  } catch {
    // D1 unavailable
  }
  return undefined;
}

export async function searchStorefront(q: string, limit = 60): Promise<Product[]> {
  const catalog = await getStorefrontCatalog();
  return searchProducts(q, limit, catalog);
}
