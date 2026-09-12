/**
 * Server-side admin authorization.
 *
 * Every admin page layout and every /api/admin/* route must call either
 * `getAdmin(request)` or `requireAdmin(request)` before acting. Nothing under
 * /admin is secure by virtue of its path — the role lives in the users table
 * and is checked on every request against the signed session cookie.
 */

import { getCloudflareContext } from "@opennextjs/cloudflare";
import { verifySession, SESSION_COOKIE } from "./session";
import { findUserById } from "./db";
import type { D1User, UserRole } from "./db";

export { SESSION_COOKIE };

export function isAdminUser(user: D1User | null | undefined): boolean {
  return Boolean(
    user &&
      user.role === "ADMIN" &&
      user.is_active === 1,
  );
}

/** Resolve the D1 binding (throws if not configured). */
function db() {
  const { env } = getCloudflareContext();
  if (!env.DB) throw new Error("D1 binding `DB` is not configured.");
  return env.DB;
}

/**
 * Returns the current admin user for a request, or null when the session is
 * missing/invalid OR the user is not an active admin.
 */
export async function getAdmin(request: Request): Promise<D1User | null> {
  const token = request.headers.get("cookie")?.split(";")
    .map((c) => c.trim())
    .find((c) => c.startsWith(`${SESSION_COOKIE}=`))
    ?.slice(SESSION_COOKIE.length + 1);

  if (!token) return null;
  const session = await verifySession(token);
  if (!session) return null;

  try {
    const user = await findUserById(session.sub);
    if (!isAdminUser(user)) return null;
    return user;
  } catch {
    return null;
  }
}

/** Convenience wrapper for API routes: 401 when not an admin. */
export async function requireAdmin(
  request: Request,
): Promise<{ error: boolean; admin: D1User | null }> {
  const admin = await getAdmin(request);
  if (!admin) return { error: true, admin: null };
  return { error: false, admin };
}

/**
 * Guard for state-changing admin routes. Requires an admin session AND the
 * custom `x-admin-request: 1` header. The header is not a secret — combined
 * with the SameSite=Lax session cookie it blocks cross-site form/fetch abuse.
 */
export async function requireAdminMutation(
  request: Request,
): Promise<{ error: boolean; admin: D1User | null; reason?: string }> {
  const { error, admin } = await requireAdmin(request);
  if (error) return { error, admin: null };
  if (request.headers.get("x-admin-request") !== "1") {
    return { error: true, admin: null, reason: "Missing CSRF guard header." };
  }
  return { error: false, admin };
}

export function isAuthorizedRole(role: UserRole, allowed: UserRole[]): boolean {
  return allowed.includes(role);
}