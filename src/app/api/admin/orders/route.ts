import { NextResponse } from "next/server";
import { requireAdmin, requireAdminMutation } from "@/lib/server/adminAuth";
import { listOrders, createOrderFromCheckout } from "@/lib/server/ops";
import type { OrderCustomer, OrderAddress, OrderItem } from "@/lib/order";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { error } = await requireAdmin(request);
  if (error) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  const { searchParams } = new URL(request.url);
  const rows = await listOrders({
    q: searchParams.get("q") ?? undefined,
    payment: searchParams.get("payment") ?? undefined,
    fulfillment: searchParams.get("fulfillment") ?? undefined,
  });
  return NextResponse.json({ orders: rows });
}

/**
 * Server-side persistence entry point for a completed (paid, Phase 3)
 * checkout. Payment/notifications are NOT part of this phase — the storefront
 * still uses localStorage orders, so in practice this is exercised by a real
 * gateway integration later. It exists so order data has one canonical store.
 */
export async function POST(request: Request) {
  const { error } = await requireAdminMutation(request);
  if (error) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  let body: {
    orderId?: string;
    customer?: OrderCustomer;
    shippingAddress?: OrderAddress;
    items?: OrderItem[];
    subtotal?: number;
    shipping?: number;
    discount?: number;
    total?: number;
    customerUserId?: string;
    notes?: string;
  };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  if (!body.orderId || !body.customer || !body.shippingAddress || !Array.isArray(body.items)) {
    return NextResponse.json({ error: "Incomplete order." }, { status: 422 });
  }
  try {
    await createOrderFromCheckout({
      orderId: body.orderId,
      customer: body.customer,
      shippingAddress: body.shippingAddress,
      items: body.items,
      subtotal: body.subtotal ?? 0,
      shipping: body.shipping ?? 0,
      discount: body.discount ?? 0,
      total: body.total ?? 0,
      customerUserId: body.customerUserId ?? null,
      notes: body.notes,
    });
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "Failed to save order." }, { status: 422 });
  }
}