import { NextResponse } from "next/server";
import { requireAdminMutation } from "@/lib/server/adminAuth";
import { setProductStatus, type AdminProductStatus } from "@/lib/server/adminProducts";
import { logAudit } from "@/lib/server/audit";

export const dynamic = "force-dynamic";

const STATUSES: AdminProductStatus[] = ["draft", "active", "archived"];

type Ctx = { params: Promise<{ id: string }> };

export async function POST(request: Request, { params }: Ctx) {
  const { error, admin } = await requireAdminMutation(request);
  if (error || !admin) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  const { id } = await params;
  let body: { status?: string };
  try {
    body = (await request.json()) as { status?: string };
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  if (!body.status || !STATUSES.includes(body.status as AdminProductStatus)) {
    return NextResponse.json({ error: "Invalid status." }, { status: 422 });
  }
  await setProductStatus(id, body.status as AdminProductStatus);
  await logAudit({
    admin,
    action: body.status === "archived" ? "product.archived" : body.status === "active" ? "product.published" : "product.unpublished",
    resource: "product",
    resourceId: id,
    detail: `status → ${body.status}`,
  });
  return NextResponse.json({ ok: true, status: body.status });
}