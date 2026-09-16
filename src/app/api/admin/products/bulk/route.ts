import { NextResponse } from "next/server";
import { requireAdminMutation } from "@/lib/server/adminAuth";
import {
  setProductStatus,
  publishImageBlock,
  type AdminProductStatus,
} from "@/lib/server/adminProducts";
import { logAudit } from "@/lib/server/audit";
import { db } from "@/lib/server/db";

export const dynamic = "force-dynamic";

/**
 * Bulk product actions (archive / activate / feature / unfeature / mark new /
 * clear new / bestseller). Always has a confirmation step in the UI and every
 * record is audited.
 */
export async function POST(request: Request) {
  const { error, admin } = await requireAdminMutation(request);
  if (error || !admin) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });

  let body: { ids?: string[]; action?: string };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  const ids = (body.ids ?? []).filter((x): x is string => typeof x === "string");
  if (ids.length === 0) return NextResponse.json({ error: "No products selected." }, { status: 422 });

  const ACTIONS = new Set([
    "archive", "activate", "feature", "unfeature",
    "mark-new", "clear-new", "mark-best", "clear-best",
  ]);
  const action = body.action ?? "";
  if (!ACTIONS.has(action)) return NextResponse.json({ error: "Invalid action." }, { status: 422 });

  const now = new Date().toISOString();
  switch (action) {
    case "archive":
    case "activate": {
      const status: AdminProductStatus = action === "archive" ? "archived" : "active";
      if (action === "activate") {
        for (const id of ids) {
          const block = await publishImageBlock(id);
          if (block) {
            return NextResponse.json({ error: block, productId: id }, { status: 422 });
          }
        }
      }
      for (const id of ids) await setProductStatus(id, status);
      break;
    }
    case "feature":
    case "unfeature": {
      const val = action === "feature" ? 1 : 0;
      await db()
        .prepare(`UPDATE admin_products SET featured = ?, updated_at = ? WHERE id IN (${ids.map(() => "?").join(",")})`)
        .bind(val, now, ...ids)
        .run();
      break;
    }
    case "mark-new":
    case "clear-new": {
      const val = action === "mark-new" ? 1 : 0;
      await db()
        .prepare(`UPDATE admin_products SET is_new = ?, updated_at = ? WHERE id IN (${ids.map(() => "?").join(",")})`)
        .bind(val, now, ...ids)
        .run();
      break;
    }
    case "mark-best":
    case "clear-best": {
      const val = action === "mark-best" ? 1 : 0;
      await db()
        .prepare(`UPDATE admin_products SET bestseller = ?, updated_at = ? WHERE id IN (${ids.map(() => "?").join(",")})`)
        .bind(val, now, ...ids)
        .run();
      break;
    }
  }

  await logAudit({
    admin,
    action: "product.edited",
    resource: "product",
    detail: `bulk ${action} (${ids.length})`,
  });
  return NextResponse.json({ ok: true, affected: ids.length });
}