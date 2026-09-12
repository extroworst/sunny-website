import { NextResponse } from "next/server";
import {
  requireAdmin,
  requireAdminMutation,
} from "@/lib/server/adminAuth";
import {
  getProduct,
  updateProduct,
  hardDeleteSafe,
  toStorefrontProduct,
  type AdminProductInput,
} from "@/lib/server/adminProducts";
import { logAudit } from "@/lib/server/audit";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(request: Request, { params }: Ctx) {
  const { error } = await requireAdmin(request);
  if (error) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  const { id } = await params;
  const full = await getProduct(id);
  if (!full) return NextResponse.json({ error: "Not found." }, { status: 404 });
  return NextResponse.json({
    product: full.product,
    variants: full.variants,
    images: full.images,
    storefront: toStorefrontProduct(full.product, full.variants, full.images),
  });
}

export async function PATCH(request: Request, { params }: Ctx) {
  const { error, admin } = await requireAdminMutation(request);
  if (error || !admin) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  const { id } = await params;
  let body: AdminProductInput;
  try {
    body = (await request.json()) as AdminProductInput;
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  try {
    const { slug } = await updateProduct(id, body);
    await logAudit({
      admin,
      action: "product.edited",
      resource: "product",
      resourceId: id,
      detail: `${body.name} (${body.status})`,
    });
    return NextResponse.json({ ok: true, slug });
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "Failed to save product." }, { status: 422 });
  }
}

export async function DELETE(request: Request, { params }: Ctx) {
  const { error, admin } = await requireAdminMutation(request);
  if (error || !admin) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  const { id } = await params;
  const result = await hardDeleteSafe(id);
  if (!result.allowed) {
    return NextResponse.json({ error: result.reason ?? "Cannot delete." }, { status: 409 });
  }
  await logAudit({
    admin,
    action: "product.deleted",
    resource: "product",
    resourceId: id,
  });
  return NextResponse.json({ ok: true });
}