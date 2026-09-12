import { NextResponse } from "next/server";
import { requireAdmin, requireAdminMutation } from "@/lib/server/adminAuth";
import { getSettings, updateSettings } from "@/lib/server/ops";
import { logAudit } from "@/lib/server/audit";

export const dynamic = "force-dynamic";

const ALLOWED_KEYS = new Set([
  "store.name",
  "store.support_email",
  "store.support_phone",
  "store.whatsapp",
  "store.currency",
  "store.default_low_stock",
  "store.status",
]);

export async function GET(request: Request) {
  const { error } = await requireAdmin(request);
  if (error) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  return NextResponse.json({ settings: await getSettings() });
}

export async function PATCH(request: Request) {
  const { error, admin } = await requireAdminMutation(request);
  if (error || !admin) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  let body: Record<string, string>;
  try {
    body = (await request.json()) as Record<string, string>;
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  const filtered: Record<string, string> = {};
  for (const [k, v] of Object.entries(body)) {
    if (ALLOWED_KEYS.has(k)) filtered[k] = String(v);
  }
  if (Object.keys(filtered).length === 0) {
    return NextResponse.json({ error: "No editable settings provided." }, { status: 422 });
  }
  await updateSettings(filtered);
  await logAudit({
    admin,
    action: "settings.edited",
    resource: "setting",
    detail: Object.keys(filtered).join(","),
  });
  return NextResponse.json({ ok: true, settings: await getSettings() });
}