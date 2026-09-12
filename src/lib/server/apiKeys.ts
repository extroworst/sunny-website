/**
 * API secret-key management.
 *
 * Secrets are generated with crypto.getRandomValues (never Math.random),
 * stored ONLY as a SHA-256 hash with a display prefix. The raw value is shown
 * a single time at creation. Revocation/expiry are enforced at verification
 * time.
 */

import { db } from "./db";
import { pbId, nowIso, randomHex, sha256Hex } from "./util";
import { logAudit } from "./audit";
import type { D1User } from "./db";

export const KEY_PREFIX = "sk_live_";

export const ALLOWED_SCOPES = [
  "products:read",
  "products:write",
  "inventory:read",
  "inventory:write",
  "orders:read",
  "orders:write",
  "customers:read",
  "analytics:read",
] as const;

export type ApiKeyScope = (typeof ALLOWED_SCOPES)[number];

export type ApiKeyRecord = {
  id: string;
  name: string;
  description: string | null;
  key_prefix: string;
  key_hash: string;
  scopes: string;
  created_by: string | null;
  created_at: string;
  expires_at: string | null;
  revoked_at: string | null;
  last_used_at: string | null;
};

/** Generate a new secret and persist its hash. Returns raw secret ONCE. */
export async function createApiKey(input: {
  name: string;
  description?: string;
  scopes: string[];
  expiresAt?: string | null;
  admin: D1User;
}): Promise<{ record: ApiKeyRecord; secret: string }> {
  const raw = `${KEY_PREFIX}${randomHex(24)}`;
  const prefix = `${raw.slice(0, KEY_PREFIX.length + 8)}...${raw.slice(-4)}`;

  const id = pbId("key");
  await db()
    .prepare(
      `INSERT INTO api_keys (id, name, description, key_prefix, key_hash, scopes, created_by, created_at, expires_at, revoked_at, last_used_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NULL, NULL)`,
    )
    .bind(
      id,
      input.name.trim(),
      input.description?.trim() || null,
      prefix,
      await sha256Hex(raw),
      JSON.stringify(input.scopes),
      input.admin.id,
      nowIso(),
      input.expiresAt ?? null,
    )
    .run();

  await logAudit({
    admin: input.admin,
    action: "apikey.created",
    resource: "api_key",
    resourceId: id,
    detail: input.name.trim(),
  });

  const record = (await db()
    .prepare("SELECT * FROM api_keys WHERE id = ?")
    .bind(id)
    .first<ApiKeyRecord>())!;
  return { record, secret: raw };
}

export async function listApiKeys(): Promise<
  Array<Omit<ApiKeyRecord, "key_hash"> | (ApiKeyRecord & { secret_display: string })>
> {
  const { results } = await db()
    .prepare(
      "SELECT id, name, description, key_prefix, scopes, created_by, created_at, expires_at, revoked_at, last_used_at FROM api_keys ORDER BY created_at DESC",
    )
    .all<ApiKeyRecord>();
  return results ?? [];
}

export async function revokeApiKey(id: string, admin: D1User, rotated = false): Promise<void> {
  await db()
    .prepare("UPDATE api_keys SET revoked_at = ? WHERE id = ? AND revoked_at IS NULL")
    .bind(nowIso(), id)
    .run();
  await logAudit({
    admin,
    action: rotated ? "apikey.rotated" : "apikey.revoked",
    resource: "api_key",
    resourceId: id,
  });
}

/** Rotate: revoke old, mint a fresh secret under a fresh record. */
export async function rotateApiKey(
  id: string,
  input: { scopes: string[]; admin: D1User },
): Promise<{ record: ApiKeyRecord; secret: string }> {
  const old = await db().prepare("SELECT * FROM api_keys WHERE id = ?").bind(id).first<ApiKeyRecord>();
  if (!old) throw new Error("API key not found.");
  await revokeApiKey(id, input.admin, true);
  const created = await createApiKey({
    name: old.name,
    description: old.description ?? undefined,
    scopes: input.scopes.length > 0 ? input.scopes : JSON.parse(old.scopes ?? "[]"),
    expiresAt: old.expires_at,
    admin: input.admin,
  });
  return created;
}

export async function deleteApiKeyRecord(id: string): Promise<void> {
  await db().prepare("DELETE FROM api_keys WHERE id = ?").bind(id).run();
}

/* ------------------------------------------------------------------ */
/*  Verification                                                       */
/* ------------------------------------------------------------------ */

export type KeyVerification = {
  valid: boolean;
  error?: "missing" | "invalid" | "revoked" | "expired" | "no_scope";
  key?: ApiKeyRecord;
};

function parseScopes(record: ApiKeyRecord): string[] {
  try {
    const arr = JSON.parse(record.scopes ?? "[]");
    return Array.isArray(arr) ? arr.filter((s) => typeof s === "string") : [];
  } catch {
    return [];
  }
}

/**
 * Read `Authorization: Bearer sk_live_...` from a request, look up the record
 * by hashing (DB stores only hashes, so we search by SHA-256 of the presented
 * secret), and enforce revoked/expired state.
 */
export async function verifyApiKey(request: Request): Promise<KeyVerification> {
  const auth = request.headers.get("authorization") ?? "";
  const secret = auth.startsWith("Bearer ") ? auth.slice(7).trim() : "";
  if (!secret.startsWith(KEY_PREFIX)) return { valid: false, error: "missing" };

  const hash = await sha256Hex(secret);
  const record = await db()
    .prepare("SELECT * FROM api_keys WHERE key_hash = ?")
    .bind(hash)
    .first<ApiKeyRecord>();

  if (!record) return { valid: false, error: "invalid" };
  if (record.revoked_at) return { valid: false, error: "revoked", key: record };
  if (record.expires_at && record.expires_at < nowIso()) {
    return { valid: false, error: "expired", key: record };
  }

  await db()
    .prepare("UPDATE api_keys SET last_used_at = ? WHERE id = ?")
    .bind(nowIso(), record.id)
    .run();

  return { valid: true, key: record };
}

/** Check a verified key against a required scope. */
export function keyHasScope(key: ApiKeyRecord, scope: string): boolean {
  return parseScopes(key).includes(scope);
}