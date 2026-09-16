import { db, stmt } from "./db";
import type { Product } from "@/lib/data.gen";
import { products as staticProducts } from "@/lib/data.gen";
import { ensureCatalogSynced } from "./catalogSync";
import { pbId, nowIso, slugifyValue, isInt } from "./util";
import { getProductImageStorage, publicUrlToKey } from "./storage";
import type { D1User } from "./db";

export type AdminProductStatus = "draft" | "active" | "out_of_stock" | "archived";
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
  /** Higher = earlier in storefront merchandising order. */
  priority?: number;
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
  images: Array<{
    id?: string;
    url: string;
    key?: string;
    role: string;
    sort: number;
    isPrimary: boolean;
    alt?: string;
  }>;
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
  priority: number;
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
  object_key: string | null;
  alt_text: string;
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
  await ensureCatalogSynced();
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

async function slugTaken(slug: string, excludeProductId?: string): Promise<boolean> {
  const existing = await db()
    .prepare("SELECT id FROM admin_products WHERE slug = ? AND id <> ?")
    .bind(slug, excludeProductId ?? "")
    .first<{ id: string }>();
  return Boolean(existing);
}

export async function uniqueSlug(name: string, excludeProductId?: string): Promise<string> {
  const base = slugifyValue(name) || "product";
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
  // Images are only required once a product is published (active). Drafts (and
  // archived products) may legitimately have no image — especially while image
  // storage is temporarily unavailable. Publish shortly therefore stays gated.
  const images = input.images ?? [];
  checklist.images = input.status !== "active" || images.length > 0;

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
  if (input.status === "active" && !checklist.images) {
    errors.push("Add at least one product image before publishing.");
  }

  return { ok: errors.length === 0, errors, checklist };
}

/**
 * Guard for publishing actions that bypass the full edit form (status change,
 * bulk activate): a product with zero images must never go live.
 */
export async function publishImageBlock(id: string): Promise<string | null> {
  const row = await db()
    .prepare("SELECT COUNT(*) AS c FROM admin_product_images WHERE product_id = ?")
    .bind(id)
    .first<{ c: number }>();
  if ((row?.c ?? 0) === 0) {
    return "Cannot publish until at least one product image is added.";
  }
  return null;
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
      `INSERT INTO admin_products (id, storefront_id, name, slug, short_description, description, type, gender, price, mrp, colors, status, featured, is_new, bestseller, priority, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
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
      Math.max(0, Math.floor(input.priority ?? 0)),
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
    const imageId = img.id ?? pbId("img");
    const objectKey = img.key ?? publicUrlToKey(img.url);
    statements.push(
      stmt(
        `INSERT INTO admin_product_images (id, product_id, url, object_key, alt_text, role, sort, is_primary, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        imageId, productId, img.url, objectKey, img.alt?.trim() ?? "", img.role, img.sort,
        img.isPrimary ? 1 : 0, now,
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

  // Public URLs are slug-based. When an admin renames a product, keep the old
  // slug alive via a redirect row so existing links / bookmarks don't break.
  if (slug !== existing.slug) {
    try {
      await db()
        .prepare("DELETE FROM product_redirects WHERE from_slug = ? OR to_slug = ?")
        .bind(existing.slug, existing.slug)
        .run();
    } catch {
      // product_redirects may be missing on un-migrated databases; ignore.
    }
  }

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
           price = ?, mrp = ?, colors = ?, status = ?, featured = ?, is_new = ?, bestseller = ?, priority = ?, updated_at = ?
       WHERE id = ?`,
      input.name.trim(), slug, input.shortDescription?.trim() ?? null, input.description?.trim() ?? null,
      input.type.trim(), input.gender, input.price, input.mrp ?? null, JSON.stringify(input.colors ?? []),
      input.status, input.featured ? 1 : 0, input.isNew ? 1 : 0, input.bestseller ? 1 : 0,
      Math.max(0, Math.floor(input.priority ?? 0)), now, id,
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
           SET sku = ?, price = ?, compare_at_price = ?, stock = ?, low_stock_threshold = ?, status = ?, updated_at = ?
           WHERE id = ?`,
          sku, v.price, v.compareAtPrice ?? null, Math.max(0, Math.floor(v.stock ?? 0)), v.lowStockThreshold,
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

  // replace images. Image row ids are client-stable (the editor keeps them on
  // edit), so storage object keys survive renames/re-saves.
  const { results: currentImages } = await db()
    .prepare("SELECT * FROM admin_product_images WHERE product_id = ?")
    .bind(id)
    .all<AdminImageRow>();
  statements.push(stmt("DELETE FROM admin_product_images WHERE product_id = ?", id));
  const newKeys = new Set<string>();
  for (const img of input.images ?? []) {
    const key = img.key ?? publicUrlToKey(img.url) ?? "";
    if (key) newKeys.add(key);
    const imageId = img.id ?? pbId("img");
    statements.push(
      stmt(
        `INSERT INTO admin_product_images (id, product_id, url, object_key, alt_text, role, sort, is_primary, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        imageId, id, img.url, key || null, img.alt?.trim() ?? "", img.role, img.sort,
        img.isPrimary ? 1 : 0, now,
      ),
    );
  }

  await db().batch(statements);

  // Delete storage objects that a re-save dropped from the product. This is a
  // no-op while storage is disabled and never awaited — orphan cleanup must
  // not break (or delay) a successful edit.
  const storage = getProductImageStorage();
  for (const old of currentImages ?? []) {
    if (old.object_key && !newKeys.has(old.object_key)) {
      storage.deleteObject(old.object_key).catch(() => {});
    }
  }

  // Persist the old→new slug redirect with its own error handling; a redirect
  // failure must never roll back (or break) a successful product edit.
  if (slug !== existing.slug) {
    try {
      await db()
        .prepare("INSERT INTO product_redirects (id, from_slug, to_slug, created_at) VALUES (?, ?, ?, ?)")
        .bind(pbId("red"), existing.slug, slug, now)
        .run();
    } catch {
      // product_redirects may be missing on un-migrated databases; ignore.
    }
  }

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
  const { results: imgRows } = await db()
    .prepare("SELECT object_key FROM admin_product_images WHERE product_id = ?")
    .bind(id)
    .all<{ object_key: string | null }>();
  const statements: Array<{ run(): Promise<unknown> }> = [
    stmt("DELETE FROM admin_product_images WHERE product_id = ?", id),
    ...vIds.map((vid) => stmt("DELETE FROM admin_product_variants WHERE id = ?", vid)),
    stmt("DELETE FROM admin_products WHERE id = ?", id),
  ];
  await db().batch(statements);

  // Free objects no longer referenced (no-op while storage is disabled).
  const storage = getProductImageStorage();
  for (const row of imgRows ?? []) {
    if (row.object_key) storage.deleteObject(row.object_key).catch(() => {});
  }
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

  // Real per-size inventory for this storefront product. Each size's stock is
  // the sum across its active color variants, so the storefront can reflect
  // variant-specific availability (and OUT OF STOCK) without fake data.
  const stockBySize: Record<string, number> = {};
  for (const v of active) {
    const n = Math.max(0, Math.floor(v.stock));
    stockBySize[v.size] = (stockBySize[v.size] ?? 0) + n;
  }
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
  const image = imageUrls[0] ?? "/products/placeholder.svg";
  const hoverImage = imageUrls[1] ?? imageUrls[0] ?? "/products/placeholder.svg";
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
    featured: product.featured === 1,
    priority: product.priority ?? 0,
    stockBySize,
  };
}

/** Lightweight merchandising patch (flags + priority) without full form rewrite. */
export async function updateProductMerch(
  id: string,
  patch: {
    isNew?: boolean;
    bestseller?: boolean;
    featured?: boolean;
    priority?: number;
  },
): Promise<void> {
  const existing = await db()
    .prepare("SELECT id, is_new, bestseller, featured, priority FROM admin_products WHERE id = ?")
    .bind(id)
    .first<{ id: string; is_new: number; bestseller: number; featured: number; priority: number }>();
  if (!existing) throw new Error("Product not found.");
  await db()
    .prepare(
      `UPDATE admin_products
       SET is_new = ?, bestseller = ?, featured = ?, priority = ?, updated_at = ?
       WHERE id = ?`,
    )
    .bind(
      patch.isNew === undefined ? existing.is_new : patch.isNew ? 1 : 0,
      patch.bestseller === undefined ? existing.bestseller : patch.bestseller ? 1 : 0,
      patch.featured === undefined ? existing.featured : patch.featured ? 1 : 0,
      patch.priority === undefined ? (existing.priority ?? 0) : Math.max(0, Math.floor(patch.priority)),
      nowIso(),
      id,
    )
    .run();
}

/** Product-centric dashboard metrics (admin catalog + static seed awareness). */
export async function productDashboardMetrics(): Promise<{
  total: number;
  men: number;
  women: number;
  kids: number;
  newArrivals: number;
  bestsellers: number;
  priority: number;
  outOfStock: number;
  featured: number;
  draft: number;
}> {
  await ensureCatalogSynced();

  try {
    const [byGender, flags, out, draft] = await Promise.all([
      db()
        .prepare(
          `SELECT gender, COUNT(*) AS c FROM admin_products
           WHERE status IN ('active','out_of_stock','draft') GROUP BY gender`,
        )
        .all<{ gender: string; c: number }>(),
      db()
        .prepare(
          `SELECT
             SUM(CASE WHEN is_new = 1 THEN 1 ELSE 0 END) AS new_arrivals,
             SUM(CASE WHEN bestseller = 1 THEN 1 ELSE 0 END) AS bestsellers,
             SUM(CASE WHEN featured = 1 THEN 1 ELSE 0 END) AS featured,
             SUM(CASE WHEN COALESCE(priority,0) > 0 THEN 1 ELSE 0 END) AS priority,
             COUNT(*) AS total
           FROM admin_products WHERE status != 'archived'`,
        )
        .first<{
          new_arrivals: number;
          bestsellers: number;
          featured: number;
          priority: number;
          total: number;
        }>(),
      db()
        .prepare(
          `SELECT COUNT(DISTINCT p.id) AS c
           FROM admin_products p
           WHERE p.status = 'out_of_stock'
              OR (
                p.status = 'active'
                AND NOT EXISTS (
                  SELECT 1 FROM admin_product_variants v
                  WHERE v.product_id = p.id AND v.status = 'active' AND v.stock > 0
                )
              )`,
        )
        .first<{ c: number }>(),
      db()
        .prepare(`SELECT COUNT(*) AS c FROM admin_products WHERE status = 'draft'`)
        .first<{ c: number }>(),
    ]);

    const genderMap: Record<string, number> = {};
    for (const r of byGender.results ?? []) genderMap[r.gender] = r.c;

    return {
      total: flags?.total ?? 0,
      men: genderMap.Men ?? 0,
      women: genderMap.Women ?? 0,
      kids: genderMap.Kids ?? 0,
      newArrivals: flags?.new_arrivals ?? 0,
      bestsellers: flags?.bestsellers ?? 0,
      priority: flags?.priority ?? 0,
      outOfStock: out?.c ?? 0,
      featured: flags?.featured ?? 0,
      draft: draft?.c ?? 0,
    };
  } catch {
    return {
      total: 0,
      men: 0,
      women: 0,
      kids: 0,
      newArrivals: 0,
      bestsellers: 0,
      priority: 0,
      outOfStock: 0,
      featured: 0,
      draft: 0,
    };
  }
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