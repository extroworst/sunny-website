import { db, stmt } from "./db";
import { pbId, nowIso } from "./util";
import type { D1User } from "./db";

export type AuditAction =
  | "admin.login"
  | "admin.logout"
  | "admin.created"
  | "admin.edited"
  | "admin.deactivated"
  | "admin.removed"
  | "product.created"
  | "product.edited"
  | "product.archived"
  | "product.published"
  | "product.unpublished"
  | "product.deleted"
  | "image.uploaded"
  | "image.deleted"
  | "inventory.adjusted"
  | "order.status_changed"
  | "order.tracking_changed"
  | "customer.note"
  | "apikey.created"
  | "apikey.revoked"
  | "apikey.rotated"
  | "apikey.deleted"
  | "discount.created"
  | "discount.edited"
  | "discount.deleted"
  | "settings.edited"
  | "settings.updated"
  | "category.created"
  | "category.edited"
  | "category.archived"
  | "audit.cleared";

/** Record an admin operation in the audit log. Never logs secrets/hashes. */
export async function logAudit(input: {
  admin?: D1User | null;
  action: AuditAction;
  resource: string;
  resourceId?: string;
  detail?: string;
}): Promise<void> {
  try {
    await db()
      .prepare(
        `INSERT INTO audit_logs (id, admin_id, admin_email, action, resource, resource_id, detail, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      )
      .bind(
        pbId("aud"),
        input.admin?.id ?? null,
        input.admin?.email ?? null,
        input.action,
        input.resource,
        input.resourceId ?? null,
        input.detail ?? null,
        nowIso(),
      )
      .run();
  } catch {
    // Auditing must never break the primary operation.
  }
}

export async function listAuditLogs(filters?: { q?: string; limit?: number }): Promise<
  Array<Record<string, unknown>>
> {
  const q = filters?.q?.trim().toLowerCase();
  const limit = Math.min(200, filters?.limit ?? 50);
  let sql = `SELECT id, admin_email, action, resource, resource_id, detail, created_at
             FROM audit_logs`;
  const params: Array<string | number> = [];
  if (q) {
    sql += " WHERE action LIKE ? OR admin_email LIKE ? OR detail LIKE ?";
    params.push(`%${q}%`, `%${q}%`, `%${q}%`);
  }
  sql += " ORDER BY created_at DESC LIMIT ?";
  params.push(limit);
  const { results } = await db()
    .prepare(sql)
    .bind(...params)
    .all<Record<string, unknown>>();
  return results ?? [];
}

export async function clearAuditLogs(): Promise<void> {
  await db().prepare("DELETE FROM audit_logs").run();
}

export { stmt };