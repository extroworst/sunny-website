import { NextResponse } from "next/server";
import { createOrderFromCheckout, getOrder } from "@/lib/server/ops";
import {
  validateCustomerInfo,
  validateShippingAddress,
} from "@/lib/checkout";
import type { OrderCustomer, OrderAddress, OrderItem } from "@/lib/order";

export const dynamic = "force-dynamic";

const ORDER_ID_RE = /^SUN-[A-Z0-9]{6}$/;
const MAX_ITEMS = 50;
const MAX_QTY = 20;
const MAX_UNIT_PRICE = 1000000;

function isInt(n: unknown): n is number {
  return typeof n === "number" && Number.isInteger(n);
}

function str(v: unknown, max: number): v is string {
  return typeof v === "string" && v.trim().length > 0 && v.length <= max;
}

/**
 * Public checkout persistence — guest + authenticated.
 *
 * The storefront creates the order client-side and mirrors it here so the
 * admin portal (which reads the D1 `orders` table) sees every purchase.
 * Validation mirrors the checkout form; totals are recomputed server-side
 * from the submitted lines and must match.
 *
 * Interim posture (until Phase 3 gateway): payment stays `pending`, prices
 * are accepted from the validated lines (full catalog re-pricing + stock
 * decrement land with the payment integration). Abuse hardening (rate
 * limiting, captcha) also lands in Phase 3.
 */
export async function POST(request: Request) {
  let body: {
    orderId?: unknown;
    customer?: OrderCustomer;
    shippingAddress?: OrderAddress;
    items?: OrderItem[];
    subtotal?: unknown;
    shipping?: unknown;
    discount?: unknown;
    total?: unknown;
    customerUserId?: unknown;
    notes?: unknown;
  };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  if (typeof body.orderId !== "string" || !ORDER_ID_RE.test(body.orderId)) {
    return NextResponse.json({ error: "Invalid order reference." }, { status: 422 });
  }

  const customerErrors = validateCustomerInfo({
    firstName: String(body.customer?.firstName ?? ""),
    lastName: String(body.customer?.lastName ?? ""),
    email: String(body.customer?.email ?? ""),
    phone: String(body.customer?.phone ?? ""),
  });
  if (Object.keys(customerErrors).length > 0) {
    return NextResponse.json({ error: "Invalid customer details." }, { status: 422 });
  }

  const addressErrors = validateShippingAddress({
    line1: String(body.shippingAddress?.line1 ?? ""),
    line2: typeof body.shippingAddress?.line2 === "string" ? body.shippingAddress.line2 : "",
    city: String(body.shippingAddress?.city ?? ""),
    state: String(body.shippingAddress?.state ?? ""),
    pin: String(body.shippingAddress?.pin ?? ""),
    country: String(body.shippingAddress?.country ?? ""),
  });
  if (Object.keys(addressErrors).length > 0) {
    return NextResponse.json({ error: "Invalid shipping address." }, { status: 422 });
  }

  if (!Array.isArray(body.items) || body.items.length === 0 || body.items.length > MAX_ITEMS) {
    return NextResponse.json({ error: "Invalid items." }, { status: 422 });
  }
  for (const it of body.items) {
    if (
      !isInt(it.productId) ||
      !str(it.productName, 120) ||
      !str(it.slug, 120) ||
      !str(it.selectedSize, 20) ||
      !isInt(it.quantity) || it.quantity < 1 || it.quantity > MAX_QTY ||
      !isInt(it.unitPrice) || it.unitPrice <= 0 || it.unitPrice > MAX_UNIT_PRICE ||
      it.lineTotal !== it.unitPrice * it.quantity ||
      (it.selectedColor !== undefined && (typeof it.selectedColor !== "string" || it.selectedColor.length > 40)) ||
      (typeof it.image !== "string" || it.image.length > 500)
    ) {
      return NextResponse.json({ error: "Invalid items." }, { status: 422 });
    }
  }

  const subtotal = body.items.reduce((n, it) => n + it.lineTotal, 0);
  if (subtotal <= 0 || body.subtotal !== subtotal || body.shipping !== 0 || body.discount !== 0 || body.total !== subtotal) {
    return NextResponse.json({ error: "Totals mismatch." }, { status: 422 });
  }

  const notes = typeof body.notes === "string" ? body.notes.trim().slice(0, 500) : undefined;
  const email = String(body.customer?.email ?? "").trim().toLowerCase();

  try {
    await createOrderFromCheckout({
      orderId: body.orderId,
      customer: {
        firstName: String(body.customer?.firstName).trim(),
        lastName: String(body.customer?.lastName).trim(),
        email,
        phone: String(body.customer?.phone).trim(),
      },
      shippingAddress: {
        line1: String(body.shippingAddress?.line1).trim(),
        line2: typeof body.shippingAddress?.line2 === "string" ? body.shippingAddress.line2.trim() || undefined : undefined,
        city: String(body.shippingAddress?.city).trim(),
        state: String(body.shippingAddress?.state).trim(),
        pin: String(body.shippingAddress?.pin).trim(),
        country: String(body.shippingAddress?.country).trim(),
      },
      items: body.items,
      subtotal,
      shipping: 0,
      discount: 0,
      total: subtotal,
      customerUserId: typeof body.customerUserId === "string" ? body.customerUserId : null,
      notes,
    });
    return NextResponse.json({ ok: true, orderId: body.orderId }, { status: 201 });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "";
    // Retry-safe: the same order reference from the same customer is idempotent.
    if (/UNIQUE constraint failed/i.test(msg)) {
      const existing = await getOrder(body.orderId).catch(() => null);
      if (existing && existing.customer.email.toLowerCase() === email) {
        return NextResponse.json({ ok: true, orderId: body.orderId, deduped: true }, { status: 201 });
      }
      return NextResponse.json({ error: "Order reference already used." }, { status: 409 });
    }
    return NextResponse.json({ error: "Failed to save order." }, { status: 422 });
  }
}
