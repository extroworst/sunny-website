import { NextResponse } from "next/server";
import { requireAdmin, requireAdminMutation } from "@/lib/server/adminAuth";
import { listInventory, adjustVariantStock, variantMovements } from "@/lib/server/adminProducts";
import { logAudit } from "@/lib/server/audit";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { error } = await requireAdmin(request);
  if (error) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  const { searchParams } = new URL(request.url);
  const rows = await listInventory({
    q: searchParams.get("q") ?? undefined,
    state: (searchParams.get("state") as "low" | "out" | "in" | "all") ?? "all",
    category: searchParams.get("category") ?? undefined,
    productId: searchParams.get("productId") ?? undefined,
  });
  return NextResponse.json({ inventory: rows });
}

export async function POST(request: Request) {
  const { error, admin } = await requireAdminMutation(request);
  if (error || !admin) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  let body: { variantId?: string; change?: number; reason?: string };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  if (!body.variantId || typeof body.change !== "number") {
    return NextResponse.json({ error: "Variant and adjustment amount are required." }, { status: 422 });
  }
  try {
    const updated = await adjustVariantStock({
      variantId: body.variantId,
      change: body.change,
      reason: body.reason ?? "",
      admin,
    });
    await logAudit({
      admin,
      action: "inventory.adjusted",
      resource: "inventory",
      resourceId: body.variantId,
      detail:
        `${updated?.sku ?? body.variantId} ${body.change > 0 ? "+" : ""}${body.change}` +
        ` (${body.reason})`,
    });
    return NextResponse.json({ ok: true, variant: updated });
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "Failed to adjust stock." }, { status: 422 });
  }
}

export async function PATCH(request: Request) {
  // GET variant movement history
  const { error } = await requireAdmin(request);
  if (error) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  let body: { variantId?: string };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  if (!body.variantId) return NextResponse.json({ error: "Variant required." }, { status: 422 });
  const movements = await variantMovements(body.variantId);
  return NextResponse.json({ movements });
}