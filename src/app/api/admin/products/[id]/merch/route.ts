import { NextResponse } from "next/server";
import { requireAdminMutation } from "@/lib/server/adminAuth";
import { updateProductMerch } from "@/lib/server/adminProducts";
import { logAudit } from "@/lib/server/audit";

export const dynamic = "force-dynamic";

type Body = {
  isNew?: boolean;
  bestseller?: boolean;
  featured?: boolean;
  priority?: number;
};

export async function PATCH(
  request: Request,
  ctx: { params: Promise<{ id: string }> },
) {
  const { error, admin } = await requireAdminMutation(request);
  if (error || !admin) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const { id } = await ctx.params;
  let body: Body;
  try {
    body = (await request.json()) as Body;
  } catch {
    return NextResponse.json({ error: "Invalid JSON." }, { status: 400 });
  }

  try {
    await updateProductMerch(id, body);
    await logAudit({
      admin,
      action: "product.edited",
      resource: "product",
      resourceId: id,
      detail: `merch ${JSON.stringify(body)}`,
    });
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Update failed." },
      { status: 400 },
    );
  }
}
