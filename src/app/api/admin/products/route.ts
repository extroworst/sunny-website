import { NextResponse } from "next/server";
import { requireAdmin, requireAdminMutation } from "@/lib/server/adminAuth";
import { listProductRows, createProduct, type AdminProductInput } from "@/lib/server/adminProducts";
import { logAudit } from "@/lib/server/audit";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { error } = await requireAdmin(request);
  if (error) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q") ?? "";
  const status = searchParams.get("status") ?? "all";
  const category = searchParams.get("category") ?? "all";

  let rows = await listProductRows();
  if (q) {
    const term = q.toLowerCase();
    rows = rows.filter(
      (r) =>
        r.name.toLowerCase().includes(term) ||
        r.slug.toLowerCase().includes(term) ||
        r.type.toLowerCase().includes(term),
    );
  }
  if (status !== "all") rows = rows.filter((r) => r.status === status);
  if (category !== "all") rows = rows.filter((r) => r.type === category);
  return NextResponse.json({ products: rows });
}

export async function POST(request: Request) {
  const { error, admin } = await requireAdminMutation(request);
  if (error || !admin) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  let body: AdminProductInput;
  try {
    body = (await request.json()) as AdminProductInput;
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  try {
    const result = await createProduct(body);
    await logAudit({
      admin,
      action: "product.created",
      resource: "product",
      resourceId: result.id,
      detail: `${body.name} (${body.status})`,
    });
    return NextResponse.json({ ok: true, ...result }, { status: 201 });
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "Failed to create product." }, { status: 422 });
  }
}