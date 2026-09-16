import { NextResponse } from "next/server";
import { requireAdmin, requireAdminMutation } from "@/lib/server/adminAuth";
import { revokeApiKey, rotateApiKey, deleteApiKeyRecord, ALLOWED_SCOPES, type ApiKeyScope } from "@/lib/server/apiKeys";
import { logAudit } from "@/lib/server/audit";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

/** Rotate (revoke + mint) — the raw secret is generated a single time. */
export async function PATCH(request: Request, { params }: Ctx) {
  const { error, admin } = await requireAdminMutation(request);
  if (error || !admin) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  const { id } = await params;
  let body: { scopes?: string[] };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  const scopes = (body.scopes ?? []).filter((s): s is ApiKeyScope =>
    (ALLOWED_SCOPES as readonly string[]).includes(s),
  );
  try {
    const created = await rotateApiKey(id, { scopes, admin });
    return NextResponse.json({ ok: true, key: created.record, secret: created.secret });
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "Failed to rotate key." }, { status: 404 });
  }
}

export async function DELETE(request: Request, { params }: Ctx) {
  const { error, admin } = await requireAdminMutation(request);
  if (error || !admin) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  const { id } = await params;
  await revokeApiKey(id, admin);
  return NextResponse.json({ ok: true });
}

/** Permanent deletion (removes even the hash) — only after explicit confirmation. */
export async function PUT(request: Request, { params }: Ctx) {
  const { error, admin } = await requireAdminMutation(request);
  if (error || !admin) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  const { id } = await params;
  let body: { permanent?: boolean };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  if (body.permanent !== true) {
    return NextResponse.json({ error: "Confirmation required." }, { status: 422 });
  }
  await deleteApiKeyRecord(id);
  await logAudit({
    admin,
    action: "apikey.deleted",
    resource: "api-key",
    resourceId: id,
    detail: "permanent deletion",
  });
  return NextResponse.json({ ok: true });
}