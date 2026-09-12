import { NextResponse } from "next/server";
import { requireAdmin, requireAdminMutation } from "@/lib/server/adminAuth";
import { listDiscounts, createDiscount, type DiscountInput } from "@/lib/server/ops";
import { logAudit } from "@/lib/server/audit";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { error } = await requireAdmin(request);
  if (error) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  return NextResponse.json({ discounts: await listDiscounts() });
}

export async function POST(request: Request) {
  const { error, admin } = await requireAdminMutation(request);
  if (error || !admin) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  let body: DiscountInput;
  try {
    body = (await request.json()) as DiscountInput;
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  try {
    await createDiscount(body);
    await logAudit({
      admin,
      action: "discount.created",
      resource: "discount",
      detail: body.code,
    });
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "Failed to create discount." }, { status: 422 });
  }
}