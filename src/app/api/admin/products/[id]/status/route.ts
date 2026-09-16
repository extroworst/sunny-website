import { NextResponse } from "next/server";
import { requireAdminMutation } from "@/lib/server/adminAuth";
import {
  setProductStatus,
  publishImageBlock,
  type AdminProductStatus,
} from "@/lib/server/adminProducts";
import { logAudit } from "@/lib/server/audit";

export const dynamic = "force-dynamic";

const STATUSES: AdminProductStatus[] = ["draft", "active", "out_of_stock", "archived"];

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
  const target = body.status as AdminProductStatus;
  if (target === "active") {
    const block = await publishImageBlock(id);
    if (block) return NextResponse.json({ error: block }, { status: 422 });
  }
  await setProductStatus(id, target);
  await logAudit({
    admin,
    action: target === "archived" ? "product.archived" : target === "active" ? "product.published" : "product.unpublished",
    resource: "product",
    resourceId: id,
    detail: `status → ${target}`,
  });
  return NextResponse.json({ ok: true, status: target });
}