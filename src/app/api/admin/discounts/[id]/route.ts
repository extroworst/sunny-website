import { NextResponse } from "next/server";
import { requireAdminMutation } from "@/lib/server/adminAuth";
import { updateDiscount, deleteDiscount, type DiscountInput } from "@/lib/server/ops";
import { logAudit } from "@/lib/server/audit";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: Ctx) {
  const { error, admin } = await requireAdminMutation(request);
  if (error || !admin) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  const { id } = await params;
  let body: DiscountInput;
  try {
    body = (await request.json()) as DiscountInput;
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  try {
    await updateDiscount(id, body);
    await logAudit({
      admin,
      action: "discount.edited",
      resource: "discount",
      resourceId: id,
      detail: body.code,
    });
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "Failed to update discount." }, { status: 422 });
  }
}

export async function DELETE(request: Request, { params }: Ctx) {
  const { error, admin } = await requireAdminMutation(request);
  if (error || !admin) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  const { id } = await params;
  await deleteDiscount(id);
  await logAudit({
    admin,
    action: "discount.deleted",
    resource: "discount",
    resourceId: id,
  });
  return NextResponse.json({ ok: true });
}