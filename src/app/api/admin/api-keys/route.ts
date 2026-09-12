import { NextResponse } from "next/server";
import { requireAdmin, requireAdminMutation } from "@/lib/server/adminAuth";
import { createApiKey, listApiKeys, ALLOWED_SCOPES, type ApiKeyScope } from "@/lib/server/apiKeys";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { error } = await requireAdmin(request);
  if (error) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  return NextResponse.json({ keys: await listApiKeys() });
}

export async function POST(request: Request) {
  const { error, admin } = await requireAdminMutation(request);
  if (error || !admin) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  let body: { name?: string; description?: string; scopes?: string[]; expiresAt?: string | null };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  const name = body.name?.trim();
  if (!name) return NextResponse.json({ error: "Key name is required." }, { status: 422 });
  const scopes = (body.scopes ?? []).filter((s): s is ApiKeyScope =>
    (ALLOWED_SCOPES as readonly string[]).includes(s),
  );
  if (scopes.length === 0) return NextResponse.json({ error: "At least one scope is required." }, { status: 422 });

  const created = await createApiKey({
    name,
    description: body.description ?? "",
    scopes,
    expiresAt: body.expiresAt ?? null,
    admin,
  });
  return NextResponse.json({
    ok: true,
    key: created.record,
    secret: created.secret,
  }, { status: 201 });
}