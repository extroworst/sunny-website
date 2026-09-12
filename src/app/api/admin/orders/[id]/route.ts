import { NextResponse } from "next/server";
import { requireAdmin, requireAdminMutation } from "@/lib/server/adminAuth";
import { getOrder, updateOrderStatus, updateOrderTracking } from "@/lib/server/ops";
import type { PaymentStatus, FulfillmentStatus } from "@/lib/order";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(request: Request, { params }: Ctx) {
  const { error } = await requireAdmin(request);
  if (error) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  const { id } = await params;
  const order = await getOrder(id);
  if (!order) return NextResponse.json({ error: "Order not found." }, { status: 404 });
  return NextResponse.json({ order });
}

export async function PATCH(request: Request, { params }: Ctx) {
  const { error, admin } = await requireAdminMutation(request);
  if (error || !admin) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  const { id } = await params;
  let body: {
    paymentStatus?: PaymentStatus;
    fulfillmentStatus?: FulfillmentStatus;
    tracking?: { courier?: string; trackingId?: string; trackingUrl?: string };
  };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  try {
    if (body.tracking) {
      await updateOrderTracking(id, body.tracking, admin);
    }
    if (body.paymentStatus || body.fulfillmentStatus) {
      await updateOrderStatus(id, {
        paymentStatus: body.paymentStatus,
        fulfillmentStatus: body.fulfillmentStatus,
      }, admin);
    }
    const updated = await getOrder(id);
    return NextResponse.json({ ok: true, order: updated });
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "Failed to update order." }, { status: 422 });
  }
}