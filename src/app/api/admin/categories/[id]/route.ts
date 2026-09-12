import { NextResponse } from "next/server";
import { requireAdmin, requireAdminMutation } from "@/lib/server/adminAuth";
import { updateCategory, archiveCategory } from "@/lib/server/ops";
import { logAudit } from "@/lib/server/audit";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: Ctx) {
  const { error, admin } = await requireAdminMutation(request);
  if (error || !admin) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  const { id } = await params;
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  try {
    const category = await updateCategory(id, body);
    await logAudit({
      admin,
      action: "category.edited",
      resource: "category",
      resourceId: id,
      detail: body.name,
    });
    return NextResponse.json({ ok: true, category });
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "Failed to update category." }, { status: 422 });
  }
}

export async function DELETE(request: Request, { params }: Ctx) {
  const { error, admin } = await requireAdminMutation(request);
  if (error || !admin) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  const { id } = await params;
  try {
    const result = await archiveCategory(id);
    if (!result) return NextResponse.json({ error: "Category not found." }, { status: 404 });
    await logAudit({
      admin,
      action: "category.archived",
      resource: "category",
      resourceId: id,
    });
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "Failed to archive category." }, { status: 422 });
  }
}