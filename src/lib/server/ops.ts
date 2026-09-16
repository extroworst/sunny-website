import { db } from "./db";
import { ensureCatalogSynced } from "./catalogSync";
import { pbId, nowIso, isInt, slugifyValue } from "./util";
import { logAudit } from "./audit";
import type { D1User } from "./db";
import type {
  Order,
  OrderCustomer,
  OrderAddress,
  OrderItem,
  PaymentStatus,
  FulfillmentStatus,
} from "@/lib/order";

/* ------------------------------------------------------------------ */
/*  Orders                                                             */
/* ------------------------------------------------------------------ */

export type OrderRow = {
  id: string;
  order_id: string;
  customer: string;
  shipping_address: string;
  items: string;
  subtotal: number;
  shipping: number;
  discount: number;
  total: number;
  currency: string;
  payment_status: PaymentStatus;
  fulfillment_status: FulfillmentStatus;
  tracking_id: string | null;
  tracking_url: string | null;
  courier: string | null;
  customer_user_id: string | null;
  customer_email: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
};

export const PAYMENT_STATUSES: PaymentStatus[] = ["pending", "paid", "failed", "refunded"];
export const FULFILLMENT_STATUSES: FulfillmentStatus[] = [
  "pending", "confirmed", "processing", "shipped", "delivered", "cancelled",
];

function parseOrder(row: OrderRow): Order & { row: OrderRow } {
  return {
    orderId: row.order_id,
    createdAt: row.created_at,
    customer: JSON.parse(row.customer) as OrderCustomer,
    shippingAddress: JSON.parse(row.shipping_address) as OrderAddress,
    items: JSON.parse(row.items) as OrderItem[],
    subtotal: row.subtotal,
    shipping: row.shipping,
    discount: row.discount,
    total: row.total,
    paymentStatus: row.payment_status,
    fulfillmentStatus: row.fulfillment_status,
    trackingId: row.tracking_id ?? undefined,
    trackingUrl: row.tracking_url ?? undefined,
    notes: row.notes ?? undefined,
    row,
  };
}

export async function listOrders(filters?: {
  q?: string;
  payment?: string;
  fulfillment?: string;
}): Promise<OrderRow[]> {
  let sql = `SELECT * FROM orders WHERE 1=1`;
  const params: Array<string | number> = [];
  const q = filters?.q?.trim().toLowerCase();
  if (q) {
    sql += " AND (order_id LIKE ? OR customer_email LIKE ? OR customer LIKE ?)";
    params.push(`%${q}%`, `%${q}%`, `%${q}%`);
  }
  if (filters?.payment && filters.payment !== "all") {
    sql += " AND payment_status = ?";
    params.push(filters.payment);
  }
  if (filters?.fulfillment && filters.fulfillment !== "all") {
    sql += " AND fulfillment_status = ?";
    params.push(filters.fulfillment);
  }
  sql += " ORDER BY created_at DESC LIMIT 200";
  const { results } = await db().prepare(sql).bind(...params).all<OrderRow>();
  return results ?? [];
}

export async function getOrder(orderId: string): Promise<Order & { row: OrderRow } | null> {
  const row = await db()
    .prepare("SELECT * FROM orders WHERE order_id = ? OR id = ?")
    .bind(orderId, orderId)
    .first<OrderRow>();
  return row ? parseOrder(row) : null;
}

export async function updateOrderStatus(
  orderId: string,
  patch: { paymentStatus?: PaymentStatus; fulfillmentStatus?: FulfillmentStatus },
  admin: D1User,
): Promise<void> {
  const order = await getOrder(orderId);
  if (!order) throw new Error("Order not found.");
  const existingPayment: PaymentStatus = order.row.payment_status;
  const existingFulfillment: FulfillmentStatus = order.row.fulfillment_status;

  const nextPayment = patch.paymentStatus ?? existingPayment;
  const nextFulfillment = patch.fulfillmentStatus ?? existingFulfillment;

  if (!PAYMENT_STATUSES.includes(nextPayment)) throw new Error("Invalid payment status.");
  if (!FULFILLMENT_STATUSES.includes(nextFulfillment)) throw new Error("Invalid fulfillment status.");

  // Prevent re-activating a cancelled order silently.
  if (existingFulfillment === "cancelled" && nextFulfillment !== "cancelled") {
    throw new Error("A cancelled order cannot be re-activated. Create a new order instead.");
  }

  await db()
    .prepare(
      "UPDATE orders SET payment_status = ?, fulfillment_status = ?, updated_at = ? WHERE id = ?",
    )
    .bind(nextPayment, nextFulfillment, nowIso(), order.row.id)
    .run();

  await logAudit({
    admin,
    action: "order.status_changed",
    resource: "order",
    resourceId: orderId,
    detail: `payment ${existingPayment} → ${nextPayment}, fulfillment ${existingFulfillment} → ${nextFulfillment}`,
  });
}

export async function updateOrderTracking(
  orderId: string,
  patch: { courier?: string; trackingId?: string; trackingUrl?: string },
  admin: D1User,
): Promise<void> {
  const order = await getOrder(orderId);
  if (!order) throw new Error("Order not found.");
  await db()
    .prepare(
      "UPDATE orders SET courier = ?, tracking_id = ?, tracking_url = ?, updated_at = ? WHERE id = ?",
    )
    .bind(
      patch.courier?.trim() || null,
      patch.trackingId?.trim() || null,
      patch.trackingUrl?.trim() || null,
      nowIso(),
      order.row.id,
    )
    .run();
  await logAudit({
    admin,
    action: "order.tracking_changed",
    resource: "order",
    resourceId: orderId,
    detail: `courier ${patch.courier ?? "-"}, tracking ${patch.trackingId ?? "-"}`,
  });
}

/** Server-side persistence of a (Phase 3) real order. */
export async function createOrderFromCheckout(input: {
  customer: OrderCustomer;
  shippingAddress: OrderAddress;
  items: OrderItem[];
  subtotal: number;
  shipping: number;
  discount: number;
  total: number;
  customerUserId?: string | null;
  notes?: string;
  orderId: string;
}): Promise<void> {
  const now = nowIso();
  await db()
    .prepare(
      `INSERT INTO orders (id, order_id, customer, shipping_address, items, subtotal, shipping, discount, total,
        currency, payment_status, fulfillment_status, tracking_id, tracking_url, courier, customer_user_id, customer_email, notes, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'INR', 'pending', 'pending', NULL, NULL, NULL, ?, ?, ?, ?, ?)`,
    )
    .bind(
      pbId("ord"),
      input.orderId,
      JSON.stringify(input.customer),
      JSON.stringify(input.shippingAddress),
      JSON.stringify(input.items),
      input.subtotal,
      input.shipping,
      input.discount,
      input.total,
      input.customerUserId ?? null,
      input.customer.email.toLowerCase(),
      input.notes?.trim() || null,
      now,
      now,
    )
    .run();
}

/* ------------------------------------------------------------------ */
/*  Customers                                                          */
/* ------------------------------------------------------------------ */

export type CustomerSummary = {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  phone: string | null;
  role: string;
  created_at: string;
  order_count: number;
  total_spend: number;
  last_order_at: string | null;
};

export async function listCustomers(filters?: { q?: string }): Promise<CustomerSummary[]> {
  const q = filters?.q?.trim().toLowerCase();
  const where = q ? "WHERE (u.email LIKE ? OR u.first_name LIKE ? OR u.last_name LIKE ? OR u.phone LIKE ?)" : "";
  const params = q ? [`%${q}%`, `%${q}%`, `%${q}%`, `%${q}%`] : [];
  const sql = `
    SELECT u.id, u.email, u.first_name, u.last_name, u.phone, u.role, u.created_at,
      (SELECT COUNT(*) FROM orders o WHERE o.customer_email = u.email) AS order_count,
      (SELECT COALESCE(SUM(o.total), 0) FROM orders o WHERE o.customer_email = u.email) AS total_spend,
      (SELECT MAX(o.created_at) FROM orders o WHERE o.customer_email = u.email) AS last_order_at
    FROM users u
    ${where}
    ORDER BY u.created_at DESC LIMIT 300`;
  const { results } = await db().prepare(sql).bind(...params).all<CustomerSummary>();
  return results ?? [];
}

export async function getCustomer(email: string): Promise<CustomerSummary | null> {
  const row = await db().prepare(
    `SELECT u.id, u.email, u.first_name, u.last_name, u.phone, u.role, u.created_at,
       (SELECT COUNT(*) FROM orders o WHERE o.customer_email = u.email) AS order_count,
       (SELECT COALESCE(SUM(o.total), 0) FROM orders o WHERE o.customer_email = u.email) AS total_spend,
       (SELECT MAX(o.created_at) FROM orders o WHERE o.customer_email = u.email) AS last_order_at
     FROM users u WHERE u.email = ? LIMIT 1`,
  ).bind(email.toLowerCase().trim()).first<CustomerSummary>();
  return row ?? null;
}

export async function customerOrders(email: string): Promise<OrderRow[]> {
  const { results } = await db()
    .prepare("SELECT * FROM orders WHERE customer_email = ? ORDER BY created_at DESC LIMIT 100")
    .bind(email.toLowerCase().trim())
    .all<OrderRow>();
  return results ?? [];
}

/* ------------------------------------------------------------------ */
/*  Discounts                                                          */
/* ------------------------------------------------------------------ */

export type DiscountRow = {
  id: string;
  code: string;
  type: "percent" | "fixed";
  value: number;
  active: number;
  starts_at: string | null;
  ends_at: string | null;
  min_order: number | null;
  usage_limit: number | null;
  usage_count: number;
  created_at: string;
  updated_at: string;
};

export type DiscountInput = {
  code: string;
  type: "percent" | "fixed";
  value: number;
  active: boolean;
  startsAt?: string | null;
  endsAt?: string | null;
  minOrder?: number | null;
  usageLimit?: number | null;
};

export async function listDiscounts(): Promise<DiscountRow[]> {
  const { results } = await db()
    .prepare("SELECT * FROM discounts ORDER BY created_at DESC")
    .all<DiscountRow>();
  return results ?? [];
}

export async function createDiscount(input: DiscountInput): Promise<void> {
  const code = input.code.trim().toUpperCase().replace(/\s+/g, "-");
  if (!code) throw new Error("Coupon code is required.");
  if (input.type === "percent" && (input.value <= 0 || input.value > 100)) {
    throw new Error("Percentage must be between 1 and 100.");
  }
  if (input.type === "fixed" && input.value <= 0) {
    throw new Error("Fixed amount must be greater than 0.");
  }
  const exists = await db().prepare("SELECT id FROM discounts WHERE code = ?").bind(code).first();
  if (exists) throw new Error("Coupon code already exists.");
  await db()
    .prepare(
      `INSERT INTO discounts (id, code, type, value, active, starts_at, ends_at, min_order, usage_limit, usage_count, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?)`,
    )
    .bind(pbId("dis"), code, input.type, input.value, input.active ? 1 : 0,
      input.startsAt ?? null, input.endsAt ?? null, input.minOrder ?? null, input.usageLimit ?? null,
      nowIso(), nowIso())
    .run();
}

export async function updateDiscount(id: string, input: DiscountInput): Promise<void> {
  await db()
    .prepare(
      `UPDATE discounts SET code = ?, type = ?, value = ?, active = ?, starts_at = ?, ends_at = ?,
        min_order = ?, usage_limit = ?, updated_at = ? WHERE id = ?`,
    )
    .bind(input.code.trim().toUpperCase(), input.type, input.value, input.active ? 1 : 0,
      input.startsAt ?? null, input.endsAt ?? null, input.minOrder ?? null, input.usageLimit ?? null,
      nowIso(), id)
    .run();
}

export async function deleteDiscount(id: string): Promise<void> {
  await db().prepare("DELETE FROM discounts WHERE id = ?").bind(id).run();
}

/* ------------------------------------------------------------------ */
/*  Categories                                                         */
/* ------------------------------------------------------------------ */

export type CategoryRow = {
  id: string;
  name: string;
  slug: string;
  gender: string | null;
  sort: number;
  status: "active" | "archived";
  created_at: string;
  updated_at: string;
  product_count: number;
};

function genderTitle(slugOrGender: string): string {
  const s = slugOrGender.toLowerCase();
  if (s.startsWith("women") || s.startsWith("woman")) return "Women";
  if (s.startsWith("kids") || s.startsWith("kid")) return "Kids";
  if (s.startsWith("men") || s.startsWith("man")) return "Men";
  return slugOrGender;
}

function stripGender(name: string): string {
  return name.replace(/^(Men|Women|Kids)\s+/i, "").trim();
}

export async function listCategories(): Promise<CategoryRow[]> {
  await ensureCatalogSynced();
  const { results } = await db()
    .prepare("SELECT * FROM categories ORDER BY sort ASC")
    .all<CategoryRow>();
  const rows = results ?? [];

  const { results: counts } = await db()
    .prepare("SELECT gender, type, COUNT(*) AS c FROM admin_products GROUP BY gender, type")
    .all<{ gender: string; type: string; c: number }>();
  const byType = new Map<string, number>();
  const byGender = new Map<string, number>();
  for (const r of counts ?? []) {
    const g = genderTitle(r.gender);
    byType.set(`${g}|${r.type}`, r.c);
    byGender.set(g, (byGender.get(g) ?? 0) + r.c);
  }

  return rows.map((r) => {
    let product_count = 0;
    if (r.gender) {
      const g = genderTitle(r.gender);
      if (["men", "women", "kids"].includes(r.slug.toLowerCase().trim())) {
        product_count = byGender.get(g) ?? 0;
      } else {
        product_count = byType.get(`${g}|${stripGender(r.name)}`) ?? 0;
      }
    }
    return { ...r, product_count };
  });
}

export async function createCategory(input: {
  name: string;
  slug?: string;
  gender?: string | null;
  sort?: number;
}): Promise<CategoryRow> {
  const name = input.name.trim();
  if (!name) throw new Error("Category name is required.");
  const slug = input.slug?.trim() || slugifyValue(name);
  const exists = await db().prepare("SELECT id FROM categories WHERE slug = ?").bind(slug).first();
  if (exists) throw new Error("Category slug already exists.");
  const sort = input.sort ?? 0;
  const now = nowIso();
  await db()
    .prepare(
      `INSERT INTO categories (id, name, slug, gender, sort, status, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, 'active', ?, ?)`,
    )
    .bind(pbId("cat"), name, slug, input.gender === undefined ? null : input.gender, sort, now, now)
    .run();
  return await db()
    .prepare("SELECT * FROM categories WHERE slug = ?")
    .bind(slug)
    .first<CategoryRow>() ?? { id: "", name, slug, gender: input.gender ?? null, sort, status: "active", created_at: now, updated_at: now, product_count: 0 };
}

export async function updateCategory(
  id: string,
  patch: { name?: string; slug?: string; gender?: string | null; sort?: number; status?: "active" | "archived" },
): Promise<CategoryRow | null> {
  const existing = await db().prepare("SELECT * FROM categories WHERE id = ?").bind(id).first<CategoryRow>();
  if (!existing) return null;
  const name = patch.name?.trim() || existing.name;
  const slug = patch.slug?.trim() || existing.slug;
  const other = await db().prepare("SELECT id FROM categories WHERE slug = ? AND id != ?").bind(slug, id).first();
  if (other) throw new Error("Category slug already exists.");
  await db()
    .prepare("UPDATE categories SET name = ?, slug = ?, gender = ?, sort = ?, status = ?, updated_at = ? WHERE id = ?")
    .bind(
      name,
      slug,
      patch.gender !== undefined ? patch.gender : existing.gender,
      patch.sort ?? existing.sort,
      patch.status ?? existing.status,
      nowIso(),
      id,
    )
    .run();
  return await db().prepare("SELECT * FROM categories WHERE id = ?").bind(id).first<CategoryRow>();
}

export async function archiveCategory(id: string): Promise<boolean> {
  const row = await db().prepare("SELECT id, status FROM categories WHERE id = ?").bind(id).first<{ id: string; status: string }>();
  if (!row) return false;
  if (row.status === "archived") return true;
  await db().prepare("UPDATE categories SET status = 'archived', updated_at = ? WHERE id = ?").bind(nowIso(), id).run();
  return true;
}

/* ------------------------------------------------------------------ */
/*  Settings                                                           */
/* ------------------------------------------------------------------ */

export async function getSettings(): Promise<Record<string, string>> {
  const { results } = await db().prepare("SELECT key, value FROM settings").all<{ key: string; value: string }>();
  const out: Record<string, string> = {};
  for (const r of results ?? []) out[r.key] = r.value;
  return out;
}

export async function setSetting(key: string, value: string): Promise<void> {
  await db()
    .prepare(
      `INSERT INTO settings (key, value, updated_at) VALUES (?, ?, ?)
       ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`,
    )
    .bind(key, value, nowIso())
    .run();
}

export async function updateSettings(input: Record<string, string>): Promise<void> {
  for (const [k, v] of Object.entries(input)) {
    await setSetting(k, String(v));
  }
}

/* ------------------------------------------------------------------ */
/*  Analytics (real data only)                                         */
/* ------------------------------------------------------------------ */

export type AnalyticsSummary = {
  orderCount: number;
  paidRevenue: number;
  pendingRevenue: number;
  productsSold: number;
  avgOrderValue: number;
  byPayment: Record<string, number>;
  topProducts: Array<{ name: string; slug: string; quantity: number }>;
  ordersByDay: Array<{ day: string; count: number }>;
};

export async function analyticsSummary(): Promise<AnalyticsSummary> {
  const total = await db()
    .prepare("SELECT COUNT(*) AS c, COALESCE(SUM(total), 0) AS s FROM orders")
    .first<{ c: number; s: number }>();
  const paid = await db()
    .prepare("SELECT COUNT(*) AS c, COALESCE(SUM(total), 0) AS s FROM orders WHERE payment_status = 'paid'")
    .first<{ c: number; s: number }>();
  const pending = await db()
    .prepare("SELECT COUNT(*) AS c, COALESCE(SUM(total), 0) AS s FROM orders WHERE payment_status = 'pending'")
    .first<{ c: number; s: number }>();

  const byPaymentRaw = await db()
    .prepare("SELECT payment_status AS status, COUNT(*) AS c FROM orders GROUP BY payment_status")
    .all<{ status: string; c: number }>();
  const byPayment: Record<string, number> = {};
  for (const r of byPaymentRaw.results ?? []) byPayment[r.status] = r.c;

  const topRaw = await db()
    .prepare(
      `SELECT items FROM orders`,
    )
    .all<{ items: string }>();
  const prodCount = new Map<string, number>();
  const prodSlug = new Map<string, string>();
  for (const r of topRaw.results ?? []) {
    try {
      const items = JSON.parse(r.items) as Array<{ productName?: string; slug?: string; quantity?: number }>;
      for (const it of items) {
        const key = it.productName ?? it.slug ?? "unknown";
        prodCount.set(key, (prodCount.get(key) ?? 0) + (it.quantity ?? 1));
        if (it.slug) prodSlug.set(key, it.slug);
      }
    } catch {
      // ignore malformed
    }
  }
  const topProducts = [...prodCount.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([name, quantity]) => ({ name, quantity, slug: prodSlug.get(name) ?? "" }));

  const dayRaw = await db()
    .prepare("SELECT substr(created_at, 1, 10) AS day, COUNT(*) AS c FROM orders GROUP BY day ORDER BY day DESC LIMIT 30")
    .all<{ day: string; c: number }>();
  const ordersByDay = (dayRaw.results ?? []).reverse().map((r) => ({ day: r.day, count: r.c }));

  const avg = total && total.c > 0 ? Math.round(total.s / total.c) : 0;
  return {
    orderCount: total?.c ?? 0,
    paidRevenue: paid?.s ?? 0,
    pendingRevenue: pending?.s ?? 0,
    productsSold: [...prodCount.values()].reduce((a, b) => a + b, 0),
    avgOrderValue: avg,
    byPayment,
    topProducts,
    ordersByDay,
  };
}

/* ------------------------------------------------------------------ */
/*  Dashboard                                                          */
/* ------------------------------------------------------------------ */

export type DashboardSummary = {
  ordersToday: number;
  ordersPending: number;
  revenuePaid: number;
  revenueTotal: number;
  productCount: number;
  adminProductCount: number;
  lowStockCount: number;
  outOfStockCount: number;
  customerCount: number;
  recentOrders: OrderRow[];
  lowStock: Array<{ variant_id: string; product_id: string; product_name: string; size: string; color: string | null; sku: string; stock: number; low_stock_threshold: number }>;
};

export async function dashboardSummary(): Promise<DashboardSummary> {
  await ensureCatalogSynced();
  const [today, pending, paid, products, adminProducts, low, out, customers, totalRevenue, lowStockRows] = await Promise.all([
    db().prepare("SELECT COUNT(*) AS c FROM orders WHERE substr(created_at, 1, 10) = ?").bind(new Date().toISOString().slice(0, 10)).first<{ c: number }>(),
    db().prepare("SELECT COUNT(*) AS c FROM orders WHERE fulfillment_status IN ('pending','confirmed','processing')").first<{ c: number }>(),
    db().prepare("SELECT COALESCE(SUM(total),0) AS s FROM orders WHERE payment_status = 'paid'").first<{ s: number }>(),
    db().prepare("SELECT COUNT(*) AS c FROM admin_products WHERE status = 'active'").first<{ c: number }>(),
    db().prepare("SELECT COUNT(*) AS c FROM admin_products").first<{ c: number }>(),
    db().prepare("SELECT COUNT(*) AS c FROM admin_product_variants v WHERE v.status='active' AND v.stock > 0 AND v.stock <= v.low_stock_threshold").first<{ c: number }>(),
    db().prepare("SELECT COUNT(*) AS c FROM admin_product_variants v WHERE v.status='active' AND v.stock <= 0").first<{ c: number }>(),
    db().prepare("SELECT COUNT(*) AS c FROM users WHERE role = 'CUSTOMER'").first<{ c: number }>(),
    db().prepare("SELECT COALESCE(SUM(total),0) AS s FROM orders").first<{ s: number }>(),
    db().prepare(
      `SELECT v.id AS variant_id, p.id AS product_id, p.name AS product_name, v.size, v.color, v.sku, v.stock, v.low_stock_threshold
       FROM admin_product_variants v JOIN admin_products p ON p.id = v.product_id
       WHERE v.status='active' AND p.status IN ('active','draft') AND v.stock > 0 AND v.stock <= v.low_stock_threshold
       ORDER BY v.stock ASC LIMIT 12`,
    ).all<{ variant_id: string; product_id: string; product_name: string; size: string; color: string | null; sku: string; stock: number; low_stock_threshold: number }>(),
  ]);
  const recentRaw = await db()
    .prepare("SELECT * FROM orders ORDER BY created_at DESC LIMIT 5")
    .all<OrderRow>();

  return {
    ordersToday: today?.c ?? 0,
    ordersPending: pending?.c ?? 0,
    revenuePaid: paid?.s ?? 0,
    revenueTotal: totalRevenue?.s ?? 0,
    productCount: products?.c ?? 0,
    adminProductCount: adminProducts?.c ?? 0,
    lowStockCount: low?.c ?? 0,
    outOfStockCount: out?.c ?? 0,
    customerCount: customers?.c ?? 0,
    recentOrders: recentRaw.results ?? [],
    lowStock: lowStockRows.results ?? [],
  };
}

export { isInt };