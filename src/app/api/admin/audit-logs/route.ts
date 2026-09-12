import { NextResponse } from "next/server";
import { requireAdmin, requireAdminMutation } from "@/lib/server/adminAuth";
import { listAuditLogs, clearAuditLogs } from "@/lib/server/audit";
import { logAudit } from "@/lib/server/audit";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { error } = await requireAdmin(request);
  if (error) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q") ?? "";
  const logs = await listAuditLogs({ q });
  return NextResponse.json({ logs });
}

/** Empty the audit log — explicit destructive action, always audited itself. */
export async function DELETE(request: Request) {
  const { error, admin } = await requireAdminMutation(request);
  if (error || !admin) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  await clearAuditLogs();
  await logAudit({ admin, action: "audit.cleared", resource: "audit_log" });
  return NextResponse.json({ ok: true });
}