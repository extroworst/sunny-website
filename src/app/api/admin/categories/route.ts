import { NextResponse } from "next/server";
import { requireAdmin, requireAdminMutation } from "@/lib/server/adminAuth";
import { listCategories, createCategory } from "@/lib/server/ops";
import { logAudit } from "@/lib/server/audit";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { error } = await requireAdmin(request);
  if (error) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  const categories = await listCategories();
  return NextResponse.json({ categories });
}

export async function POST(request: Request) {
  const { error, admin } = await requireAdminMutation(request);
  if (error || !admin) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  let body: { name?: string; slug?: string; gender?: string | null; sort?: number };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  if (!body.name?.trim()) {
    return NextResponse.json({ error: "Category name is required." }, { status: 422 });
  }
  try {
    const created = await createCategory({
      name: body.name,
      slug: body.slug ?? "",
      gender: body.gender ?? null,
      sort: body.sort,
    });
    await logAudit({
      admin,
      action: "category.created",
      resource: "category",
      resourceId: created.id,
      detail: `${created.name} (${created.gender ?? "all"})`,
    });
    return NextResponse.json({ ok: true, category: created }, { status: 201 });
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "Failed to create category." }, { status: 422 });
  }
}