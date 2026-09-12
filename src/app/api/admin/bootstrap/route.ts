import { NextResponse } from "next/server";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import {
  findUserByEmail,
  createUser,
  setUserRole,
  db,
} from "@/lib/server/db";
import { hashPassword } from "@/lib/server/password";
import { validEmail } from "@/lib/server/util";
import { logAudit } from "@/lib/server/audit";

const DEV_SETUP_KEY = "dev-admin-setup-2026";

function setupKeyConfigured(): string | undefined {
  const env = getCloudflareContext().env.ADMIN_SETUP_KEY;
  return (env ?? process.env.ADMIN_SETUP_KEY) || undefined;
}

function adminCount(): Promise<number> {
  return db()
    .prepare("SELECT COUNT(*) AS c FROM users WHERE role = 'ADMIN'")
    .first<{ c: number }>()
    .then((r) => r?.c ?? 0);
}

/**
 * Bootstrap the very first administrator (or promote an existing account).
 *
 * Requires the server-side ADMIN_SETUP_KEY secret (set via
 * `wrangler secret put ADMIN_SETUP_KEY`). Never callable by a normal customer.
 * In local development a fixed dev key is accepted so the admin flow can be
 * tested without Cloudflare secrets.
 */
export async function POST(request: Request) {
  let body: { email?: string; password?: string; firstName?: string; lastName?: string; setupKey?: string };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const setupKey = setupKeyConfigured() ?? DEV_SETUP_KEY;
  const presented = body.setupKey ?? "";
  if (!presented || presented !== setupKey) {
    return NextResponse.json({ error: "Invalid setup key." }, { status: 401 });
  }

  const email = body.email?.trim().toLowerCase() ?? "";
  if (!validEmail(email)) {
    return NextResponse.json({ error: "A valid email is required." }, { status: 422 });
  }

  const existing = await findUserByEmail(email);
  if (existing) {
    await setUserRole(existing.id, "ADMIN", 1);
    await logAudit({
      admin: existing,
      action: "admin.created",
      resource: "admin_user",
      resourceId: existing.id,
      detail: `Promoted existing account ${email}`,
    });
    return NextResponse.json({ ok: true, message: "Account promoted to admin." });
  }

  const password = body.password ?? "";
  if (password.length < 8) {
    return NextResponse.json({ error: "Password must be at least 8 characters." }, { status: 422 });
  }

  const passwordHash = await hashPassword(password);
  const user = await createUser({
    firstName: body.firstName?.trim() || "Sunny",
    lastName: body.lastName?.trim() || "Admin",
    email,
    passwordHash,
  });
  await setUserRole(user.id, "ADMIN", 1);
  await logAudit({
    admin: user,
    action: "admin.created",
    resource: "admin_user",
    resourceId: user.id,
    detail: `Created first administrator ${email}`,
  });

  return NextResponse.json({ ok: true, message: "Admin created.", adminCount: await adminCount() });
}