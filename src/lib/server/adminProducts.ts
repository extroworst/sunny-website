import { db, stmt } from "./db";
import type { Product } from "@/lib/data.gen";
import { products as staticProducts } from "@/lib/data.gen";
import { pbId, nowIso, slugifyValue, isInt } from "./util";
import { logAudit } from "./audit";
import type { D1User } from "./db";

export type AdminProductStatus = "draft" | "active" | "archived";
export type VariantStatus = "active" | "inactive";
export type ProductGender = "Men" | "Women" | "Kids";

export type AdminProductInput = {
  name: string;
  slug?: string;
  shortDescription?: string;
  description?: string;
  type: string;
  gender: ProductGender;
  price: number;
  mrp?: number | null;
  colors?: string[];
  status: AdminProductStatus;
  featured?: boolean;
  isNew?: boolean;
  bestseller?: boolean;
  variants: Array<{
    size: string;
    color?: string | null;
    sku: string;
    price: number;
    compareAtPrice?: number | null;
    stock: number;
    lowStockThreshold: number;
    status: VariantStatus;
  }>;
  images: Array<{ url: string; role: string; sort: number; isPrimary: boolean }>;
};

export type AdminProductRow = {
  id: string;
  storefront_id: number;
  name: string;
  slug: string;
  short_description: string | null;
  description: string | null;
  type: string;
  gender: ProductGender;
  price: number;
  mrp: number | null;
  colors: string;
  status: AdminProductStatus;
  featured: number;
  is_new: number;
  bestseller: number;
  created_at: string;
  updated_at: string;
};

export type AdminVariantRow = {
  id: string;
  product_id: string;
  size: string;
  color: string | null;
  sku: string;
  price: number;
  compare_at_price: number | null;
  stock: number;
  low_stock_threshold: number;
  status: VariantStatus;
  created_at: string;
  updated_at: string;
};

export type AdminImageRow = {
  id: string;
  product_id: string;
  url: string;
  role: string;
  sort: number;
  is_primary: number;
  created_at: string;
};

export type ProductAggregate = AdminProductRow & {
  variant_count: number;
  total_stock: number;
  low_stock_count: number;
  primary_image: string | null;
};

const GENDERS: ProductGender[] = ["Men", "Women", "Kids"];
const staticMaxId = Math.max(0, ...staticProducts.map((p) => p.id));

function parseColors(raw: string): string[] {
  try {
    const arr = JSON.parse(raw ?? "[]");
    return Array.isArray(arr) ? arr.filter((c) => typeof c === "string") : [];
  } catch {
    return [];
  }
}

/* ------------------------------------------------------------------ */
/*  Detail / list                                                      */
/* ------------------------------------------------------------------ */

export async function getProduct(id: string): Promise<{
  product: AdminProductRow;
  variants: AdminVariantRow[];
  images: AdminImageRow[];
} | null> {
  const product = await db()
    .prepare("SELECT * FROM admin_products WHERE id = ?")
    .bind(id)
    .first<AdminProductRow>();
  if (!product) return null;
  const { results: variants } = await db()
    .prepare("SELECT * FROM admin_product_variants WHERE product_id = ? ORDER BY size ASC, color ASC")
    .bind(id)
    .all<AdminVariantRow>();
  const { results: images } = await db()
    .prepare("SELECT * FROM admin_product_images WHERE product_id = ? ORDER BY is_primary DESC, sort ASC, created_at ASC")
    .bind(id)
    .all<AdminImageRow>();
  return { product, variants: variants ?? [], images: images ?? [] };
}

export async function listProductRows(): Promise<ProductAggregate[]> {
  const { results } = await db().prepare(
    `SELECT p.*,
        (SELECT COUNT(*) FROM admin_product_variants v WHERE v.product_id = p.id) AS variant_count,
        (SELECT COALESCE(SUM(v.stock), 0) FROM admin_product_variants v WHERE v.product_id = p.id) AS total_stock,
        (SELECT COUNT(*) FROM admin_product_variants v WHERE v.product_id = p.id AND v.status = 'active' AND v.stock > 0 AND v.stock <= v.low_stock_threshold) AS low_stock_count,
        (SELECT i.url FROM admin_product_images i WHERE i.product_id = p.id ORDER BY i.is_primary DESC, i.sort ASC, i.created_at ASC LIMIT 1) AS primary_image
     FROM admin_products p
     ORDER BY p.updated_at DESC`,
  ).all<ProductAggregate>();
  return results ?? [];
}

export async function getProductBySlug(slug: string): Promise<AdminProductRow | null> {
  return (
    (await db()
      .prepare("SELECT * FROM admin_products WHERE slug = ?")
      .bind(slug)
      .first<AdminProductRow>()) ?? null
  );
}

/* ------------------------------------------------------------------ */
/*  Uniqueness helpers                                                */
/* ------------------------------------------------------------------ */

const staticSlugs = new Set(staticProducts.map((p) => p.slug));

async function slugTaken(slug: string, excludeProductId?: string): Promise<boolean> {
  if (staticSlugs.has(slug)) return true;
  const existing = await db()
    .prepare("SELECT id FROM admin_products WHERE slug = ? AND id <> ?")
    .bind(slug, excludeProductId ?? "")
    .first<{ id: string }>();
  return Boolean(existing);
}

export async function uniqueSlug(name: string, excludeProductId?: string): Promise<string> {
  let base = slugifyValue(name) || "product";
  let candidate = base;
  let n = 2;
  while (await slugTaken(candidate, excludeProductId)) {
    candidate = `${base}-${n++}`;
  }
  return candidate;
}

async function skuTaken(sku: string, excludeVariantId?: string): Promise<boolean> {
  const existing = await db()
    .prepare("SELECT id FROM admin_product_variants WHERE sku = ? AND id <> ?")
    .bind(sku, excludeVariantId ?? "")
    .first<{ id: string }>();
  return Boolean(existing);
}

export async function uniqueSku(base: string, excludeVariantId?: string): Promise<string> {
  let candidate = base.toUpperCase().replace(/[^A-Z0-9-]+/g, "-").replace(/(^-|-$)/g, "");
  if (!candidate) candidate = "SKU";
  let n = 2;
  const original = candidate;
  while (await skuTaken(candidate, excludeVariantId)) {
    candidate = `${original}-${n++}`;
  }
  return candidate;
}

export function variantKey(v: { size: string; color?: string | null }): string {
  return `${v.size.trim()}__${(v.color ?? "").trim().toLowerCase()}`;
}

/* ------------------------------------------------------------------ */
/*  Validation                                                         */
/* ------------------------------------------------------------------ */

export type ProductValidation = { ok: boolean; errors: string[]; checklist: Record<string, boolean> };

export function validateProductInput(input: AdminProductInput): ProductValidation {
  const errors: string[] = [];
  const checklist: Record<string, boolean> = {};

  checklist.name = Boolean(input.name?.trim());
  checklist.slug = true; // resolved server-side
  checklist.type = Boolean(input.type?.trim());
  checklist.gender = GENDERS.includes(input.gender);
  checklist.price = isInt(input.price) && input.price > 0;
  checklist.variants = Array.isArray(input.variants) && input.variants.length > 0;
  checklist.skus = Boolean(input.variants?.length) && input.variants.every((v) => v.sku?.trim());
  checklist.images = Array.isArray(input.images) && input.images.length > 0;

  if (!checklist.name) errors.push("Product name is required.");
  if (!checklist.type) errors.push("Category is required.");
  if (!checklist.gender) errors.push("Gender must be Men, Women or Kids.");
  if (!checklist.price) errors.push("A valid product price (₹) is required.");
  if (!checklist.variants) errors.push("Add at least one size/variant.");
  if (input.variants) {
    for (const v of input.variants) {
      if (!v.size?.trim()) errors.push("Every variant needs a size (e.g. UK 8).");
      if (!(isInt(v.price) && v.price > 0)) errors.push("Every variant needs a price above 0.");
      if (!v.sku?.trim()) errors.push("Every purchasable variant needs a SKU.");
    }
  }
  if (!checklist.images) errors.push("Add at least one product image.");

  return { ok: errors.length === 0, errors, checklist };
}

/* ------------------------------------------------------------------ */
/*  Create                                                             */
/* ------------------------------------------------------------------ */

export async function createProduct(input: AdminProductInput): Promise<{ id: string; slug: string }> {
  const validation = validateProductInput(input);
  if (!validation.ok) {
    throw new Error(`Cannot create product: ${validation.errors.join(" ")}`);
  }

  const now = nowIso();
  const productId = pbId("ap");
  const slug = await uniqueSlug(input.name);
  const storefrontRow = await db()
    .prepare("SELECT COALESCE(MAX(storefront_id), 0) AS max_id FROM admin_products")
    .first<{ max_id: number }>();
  const storefrontId = Math.max(staticMaxId + 1, (storefrontRow?.max_id ?? 0) + 1);

  const variantRows: Array<{ row: { id: string; product_id: string; size: string; color: string | null; sku: string; price: number; compare_at_price: number | null; stock: number; low_stock_threshold: number; status: VariantStatus; created_at: string; updated_at: string } }> = [];

  const statements = [
    stmt(
      `INSERT INTO admin_products (id, storefront_id, name, slug, short_description, description, type, gender, price, mrp, colors, status, featured, is_new, bestseller, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      productId,
      storefrontId,
      input.name.trim(),
      slug,
      input.shortDescription?.trim() ?? null,
      input.description?.trim() ?? null,
      input.type.trim(),
      input.gender,
      input.price,
      input.mrp ?? null,
      JSON.stringify(input.colors ?? []),
      input.status,
      input.featured ? 1 : 0,
      input.isNew ? 1 : 0,
      input.bestseller ? 1 : 0,
      now,
      now,
    ),
  ];

  const skus = new Set<string>();
  const keys = new Set<string>();
  for (const v of input.variants ?? []) {
    let sku = v.sku.trim().toUpperCase();
    let n = 2;
    const originalSku = sku;
    while (skus.has(sku) || (await skuTaken(sku))) {
      sku = `${originalSku}-${n++}`;
    }
    skus.add(sku);
    const key = variantKey(v);
    if (keys.has(key)) throw new Error(`Duplicate variant: ${key}`);
    keys.add(key);

    const id = pbId("var");
    const row = {
      id,
      product_id: productId,
      size: v.size.trim(),
      color: v.color?.trim() || null,
      sku,
      price: v.price,
      compare_at_price: v.compareAtPrice ?? null,
      stock: Math.max(0, Math.floor(v.stock ?? 0)),
      low_stock_threshold: Math.max(0, Math.floor(v.lowStockThreshold ?? 5)),
      status: v.status,
      created_at: now,
      updated_at: now,
    };
    variantRows.push({ row });
    statements.push(
      stmt(
        `INSERT INTO admin_product_variants (id, product_id, size, color, sku, price, compare_at_price, stock, low_stock_threshold, status, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        row.id, row.product_id, row.size, row.color, row.sku, row.price, row.compare_at_price,
        row.stock, row.low_stock_threshold, row.status, row.created_at, row.updated_at,
      ),
    );
  }

  for (const img of input.images ?? []) {
    statements.push(
      stmt(
        `INSERT INTO admin_product_images (id, product_id, url, role, sort, is_primary, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        pbId("img"), productId, img.url, img.role, img.sort, img.isPrimary ? 1 : 0, now,
      ),
    );
  }

  if (statements.length > 1) await db().batch(statements);
  else await statements[0].run();

  return { id: productId, slug };
}

/* ------------------------------------------------------------------ */
/*  Update (merge-by-key variants, replace images)                     */
/* ------------------------------------------------------------------ */

export async function updateProduct(
  id: string,
  input: AdminProductInput,
): Promise<{ slug: string }> {
  const existing = await db()
    .prepare("SELECT * FROM admin_products WHERE id = ?")
    .bind(id)
    .first<AdminProductRow>();
  if (!existing) throw new Error("Product not found.");

  const validation = validateProductInput(input);
  if (!validation.ok) {
    throw new Error(`Cannot save product: ${validation.errors.join(" ")}`);
  }

  const now = nowIso();
  const slug = input.slug?.trim() || (await uniqueSlug(input.name, id));
  if (await slugTaken(slug, id)) throw new Error("Slug is already in use.");

  const { results: currentVariants } = await db()
    .prepare("SELECT * FROM admin_product_variants WHERE product_id = ?")
    .bind(id)
    .all<AdminVariantRow>();

  const byKey = new Map((currentVariants ?? []).map((v) => [variantKey(v), v]));
  const statements: Array<{ run(): Promise<unknown> }> = [];

  statements.push(
    stmt(
      `UPDATE admin_products
       SET name = ?, slug = ?, short_description = ?, description = ?, type = ?, gender = ?,
           price = ?, mrp = ?, colors = ?, status = ?, featured = ?, is_new = ?, bestseller = ?, updated_at = ?
       WHERE id = ?`,
      input.name.trim(), slug, input.shortDescription?.trim() ?? null, input.description?.trim() ?? null,
      input.type.trim(), input.gender, input.price, input.mrp ?? null, JSON.stringify(input.colors ?? []),
      input.status, input.featured ? 1 : 0, input.isNew ? 1 : 0, input.bestseller ? 1 : 0, now, id,
    ),
  );

  // merge variants by (size, color)
  const seenKeys = new Set<string>();
  const skus = new Set<string>();
  for (const v of input.variants ?? []) {
    const key = variantKey(v);
    if (seenKeys.has(key)) throw new Error(`Duplicate variant: ${key}`);
    seenKeys.add(key);

    let sku = v.sku.trim().toUpperCase();
    let n = 2;
    const originalSku = sku;
    while (skus.has(sku) || (await skuTaken(sku, byKey.get(key)?.id))) {
      sku = `${originalSku}-${n++}`;
    }
    skus.add(sku);

    const prev = byKey.get(key);
    if (prev) {
      statements.push(
        stmt(
          `UPDATE admin_product_variants
           SET sku = ?, price = ?, compare_at_price = ?, low_stock_threshold = ?, status = ?, updated_at = ?
           WHERE id = ?`,
          sku, v.price, v.compareAtPrice ?? null, v.lowStockThreshold,
          v.status, now, prev.id,
        ),
      );
      byKey.delete(key);
    } else {
      const vId = pbId("var");
      statements.push(
        stmt(
          `INSERT INTO admin_product_variants (id, product_id, size, color, sku, price, compare_at_price, stock, low_stock_threshold, status, created_at, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          vId, id, v.size.trim(), v.color?.trim() || null, sku, v.price,
          v.compareAtPrice ?? null, Math.max(0, Math.floor(v.stock ?? 0)),
          Math.max(0, Math.floor(v.lowStockThreshold ?? 5)), v.status, now, now,
        ),
      );
    }
  }
  // remove variants no longer present
  for (const removed of byKey.values()) {
    statements.push(stmt("DELETE FROM admin_product_variants WHERE id = ?", removed.id));
    statements.push(stmt("DELETE FROM inventory_movements WHERE variant_id = ?", removed.id));
  }

  // replace images
  statements.push(stmt("DELETE FROM admin_product_images WHERE product_id = ?", id));
  for (const img of input.images ?? []) {
    statements.push(
      stmt(
        `INSERT INTO admin_product_images (id, product_id, url, role, sort, is_primary, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        pbId("img"), id, img.url, img.role, img.sort, img.isPrimary ? 1 : 0, now,
      ),
    );
  }

  await db().batch(statements);
  return { slug };
}

/* ------------------------------------------------------------------ */
/*  Status / delete                                                    */
/* ------------------------------------------------------------------ */

export async function setProductStatus(id: string, status: AdminProductStatus): Promise<void> {
  await db()
    .prepare("UPDATE admin_products SET status = ?, updated_at = ? WHERE id = ?")
    .bind(status, nowIso(), id)
    .run();
}

export async function hardDeleteSafe(id: string): Promise<{ allowed: boolean; reason?: string }> {
  const product = await db()
    .prepare("SELECT * FROM admin_products WHERE id = ?")
    .bind(id)
    .first<AdminProductRow>();
  if (!product) return { allowed: false, reason: "Product not found." };
  if (product.status !== "draft") {
    return { allowed: false, reason: "Only draft products can be permanently deleted. Archive instead." };
  }
  const { results: variants } = await db()
    .prepare("SELECT id FROM admin_product_variants WHERE product_id = ?")
    .bind(id)
    .all<{ id: string }>();
  const vIds = (variants ?? []).map((v) => v.id);
  if (vIds.length > 0) {
    const ph = vIds.map(() => "?").join(",");
    const movements = await db()
      .prepare(`SELECT COUNT(*) AS c FROM inventory_movements WHERE variant_id IN (${ph})`)
      .bind(...vIds)
      .first<{ c: number }>();
    if ((movements?.c ?? 0) > 0) {
      return { allowed: false, reason: "This product has inventory history and cannot be hard-deleted. Archive it." };
    }
    const orders = await db()
      .prepare("SELECT COUNT(*) AS c FROM orders WHERE items LIKE ?")
      .bind(`%${product.slug}%`)
      .first<{ c: number }>();
    if ((orders?.c ?? 0) > 0) {
      return { allowed: false, reason: "This product appears in order history and cannot be deleted. Archive it." };
    }
  }
  const statements: Array<{ run(): Promise<unknown> }> = [
    stmt("DELETE FROM admin_product_images WHERE product_id = ?", id),
    ...vIds.map((vid) => stmt("DELETE FROM admin_product_variants WHERE id = ?", vid)),
    stmt("DELETE FROM admin_products WHERE id = ?", id),
  ];
  await db().batch(statements);
  return { allowed: true };
}

/* ------------------------------------------------------------------ */
/*  Inventory                                                          */
/* ------------------------------------------------------------------ */

export type InventoryRow = {
  product_id: string;
  product_name: string;
  product_slug: string;
  product_status: AdminProductStatus;
  gender: string;
  variant_id: string;
  size: string;
  color: string | null;
  sku: string;
  stock: number;
  low_stock_threshold: number;
  variant_status: VariantStatus;
  updated_at: string;
};

export async function listInventory(filters?: {
  q?: string;
  state?: "low" | "out" | "in" | "all";
  category?: string;
  productId?: string;
}): Promise<InventoryRow[]> {
  let sql = `SELECT p.id AS product_id, p.name AS product_name, p.slug AS product_slug, p.status AS product_status,
                    p.gender, v.id AS variant_id, v.size, v.color, v.sku, v.stock, v.low_stock_threshold,
                    v.status AS variant_status, v.updated_at
             FROM admin_product_variants v
             JOIN admin_products p ON p.id = v.product_id
             WHERE 1=1`;
  const params: string[] = [];
  const q = filters?.q?.trim().toLowerCase();
  if (q) {
    sql += " AND (p.name LIKE ? OR v.sku LIKE ? OR v.size LIKE ?)";
    params.push(`%${q}%`, `%${q}%`, `%${q}%`);
  }
  if (filters?.productId) {
    sql += " AND p.id = ?";
    params.push(filters.productId);
  }
  if (filters?.category && filters.category !== "all") {
    sql += " AND p.type = ?";
    params.push(filters.category);
  }
  if (filters?.state && filters.state !== "all") {
    if (filters.state === "low") sql += " AND v.stock > 0 AND v.stock <= v.low_stock_threshold";
    else if (filters.state === "out") sql += " AND v.stock <= 0";
    else if (filters.state === "in") sql += " AND v.stock > 0";
  }
  sql += " ORDER BY p.name ASC, v.size ASC, v.color ASC";
  const { results } = await db().prepare(sql).bind(...params).all<InventoryRow>();
  return results ?? [];
}

export async function adjustVariantStock(input: {
  variantId: string;
  change: number;
  reason: string;
  admin: D1User;
}): Promise<InventoryRow | null> {
  if (!Number.isFinite(input.change) || input.change === 0) {
    throw new Error("Adjustment must be a non-zero integer.");
  }
  const reason = input.reason?.trim();
  if (!reason) throw new Error("A reason is required for every inventory adjustment.");

  const variant = await db()
    .prepare("SELECT * FROM admin_product_variants WHERE id = ?")
    .bind(input.variantId)
    .first<AdminVariantRow>();
  if (!variant) throw new Error("Variant not found.");

  const change = Math.floor(input.change);
  const previous = variant.stock;
  const next = Math.max(0, previous + change);

  await db()
    .prepare("UPDATE admin_product_variants SET stock = ?, updated_at = ? WHERE id = ?")
    .bind(next, nowIso(), input.variantId)
    .run();
  await db()
    .prepare(
      `INSERT INTO inventory_movements (id, product_id, variant_id, change, previous_stock, new_stock, reason, admin_id, admin_email, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .bind(pbId("mov"), variant.product_id, variant.id, change, previous, next, reason,
      input.admin.id, input.admin.email, nowIso())
    .run();

  const { results } = await db()
    .prepare(
      `SELECT p.id AS product_id, p.name AS product_name, p.slug AS product_slug, p.status AS product_status,
              p.gender, v.id AS variant_id, v.size, v.color, v.sku, v.stock, v.low_stock_threshold,
              v.status AS variant_status, v.updated_at
       FROM admin_product_variants v
       JOIN admin_products p ON p.id = v.product_id
       WHERE v.id = ? ORDER BY p.name ASC LIMIT 1`,
    )
    .bind(input.variantId)
    .all<InventoryRow>();
  return (results ?? [])[0] ?? null;
}

export async function variantMovements(variantId: string): Promise<
  Array<{ id: string; change: number; previous_stock: number; new_stock: number; reason: string; admin_email: string | null; created_at: string }>
> {
  const { results } = await db()
    .prepare(
      `SELECT id, change, previous_stock, new_stock, reason, admin_email, created_at
       FROM inventory_movements WHERE variant_id = ? ORDER BY created_at DESC LIMIT 100`,
    )
    .bind(variantId)
    .all<{ id: string; change: number; previous_stock: number; new_stock: number; reason: string; admin_email: string | null; created_at: string }>();
  return results ?? [];
}

/* ------------------------------------------------------------------ */
/*  Storefront mapping                                                */
/* ------------------------------------------------------------------ */

export function variantLabel(v: { size: string; color?: string | null }): string {
  return v.color ? `${v.size} / ${v.color}` : v.size;
}

export function toStorefrontProduct(
  product: AdminProductRow,
  variants: AdminVariantRow[],
  images: AdminImageRow[],
): Product {
  const active = variants.filter((v) => v.status === "active");
  const sizes = [...new Set(active.map((v) => v.size).filter(Boolean))].sort();
  const variantColors = [...new Set(active.map((v) => v.color).filter((c): c is string => Boolean(c)))];
  const colors = variantColors.length > 0 ? variantColors : parseColors(product.colors);

  const prices = active.map((v) => v.price).filter((p): p is number => isInt(p) && p > 0);
  const price = prices.length > 0 ? Math.min(...prices) : product.price;
  const compareAt = active
    .map((v) => v.compare_at_price)
    .filter((c): c is number => isInt(c) && c > price);
  const mrp = compareAt.length > 0 ? Math.max(...compareAt) : product.mrp ?? undefined;

  const orderedImages = [...images].sort(
    (a, b) => Number(b.is_primary) - Number(a.is_primary) || a.sort - b.sort,
  );
  const imageUrls = orderedImages.map((i) => i.url);
  const image = imageUrls[0] ?? "";
  const hoverImage = imageUrls[1] ?? imageUrls[0] ?? "";
  const badge = product.bestseller === 1 ? "Best" : product.is_new === 1 ? "New" : undefined;

  const colorsForType = colors.length > 0 ? colors : ["black"];

  return {
    id: product.storefront_id,
    slug: product.slug,
    name: product.name,
    price,
    mrp,
    gender: product.gender,
    type: product.type,
    colors: colorsForType.slice(0, 6),
    sizes,
    description: product.description ?? product.short_description ?? "",
    images: imageUrls,
    image,
    hoverImage,
    badge,
    isNew: product.is_new === 1,
    bestseller: product.bestseller === 1,
  };
}

/** Low-stock count across all active products. */
export async function lowStockSummary(): Promise<
  Array<{ variant_id: string; product_id: string; product_name: string; size: string; color: string | null; sku: string; stock: number; low_stock_threshold: number }>
> {
  const { results } = await db().prepare(
    `SELECT v.id AS variant_id, p.id AS product_id, p.name AS product_name, v.size, v.color, v.sku, v.stock, v.low_stock_threshold
     FROM admin_product_variants v
     JOIN admin_products p ON p.id = v.product_id
     WHERE v.status = 'active' AND p.status IN ('active','draft') AND v.stock > 0 AND v.stock <= v.low_stock_threshold
     ORDER BY v.stock ASC LIMIT 20`,
  ).all<{ variant_id: string; product_id: string; product_name: string; size: string; color: string | null; sku: string; stock: number; low_stock_threshold: number }>();
  return results ?? [];
}