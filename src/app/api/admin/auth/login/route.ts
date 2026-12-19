import { NextResponse } from "next/server";
import { verifyPassword } from "@/lib/server/password";
import { createSession, SESSION_COOKIE, SESSION_MAX_AGE } from "@/lib/server/session";
import { findUserByEmail } from "@/lib/server/db";
import { isAdminUser } from "@/lib/server/adminAuth";
import { logAudit } from "@/lib/server/audit";
import { getDevAdminEmail, isDevAdminRuntime } from "@/lib/server/demoAdmin";

type Body = { email?: string; password?: string };

/**
 * Admin sign-in via the shared users table (same D1 DB as the storefront).
 * Requires role = ADMIN and is_active = 1.
 *
 * Local dev only: a blank password is accepted for the configured dev admin
 * email so testing doesn't depend on a seeded password. Production always
 * verifies the real password — isDevAdminRuntime() is false there.
 */
export async function POST(request: Request) {
  let body: Body;
  try {
    body = (await request.json()) as Body;
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const email = body.email?.trim().toLowerCase() ?? "";
  const password = body.password ?? "";
  if (!email) {
    return NextResponse.json({ error: "Email or password is incorrect." }, { status: 401 });
  }

  const allowBlankPasswordInDev =
    isDevAdminRuntime() && password === "" && email === getDevAdminEmail();

  let user;
  try {
    user = await findUserByEmail(email);
  } catch (e) {
    console.error("[admin.login] D1 lookup failed", e);
    return NextResponse.json(
      { error: "Auth database unavailable. Check the DB binding." },
      { status: 503 },
    );
  }

  if (!user || (!allowBlankPasswordInDev && !(await verifyPassword(password, user.password_hash)))) {
    return NextResponse.json({ error: "Email or password is incorrect." }, { status: 401 });
  }

  if (!isAdminUser(user)) {
    return NextResponse.json(
      { error: "Access denied. This account has no admin access." },
      { status: 403 },
    );
  }

  let token: string;
  try {
    token = await createSession(user.id);
  } catch (e) {
    console.error("[admin.login] session create failed", e);
    return NextResponse.json(
      { error: "Session signing failed. Check AUTH_SECRET." },
      { status: 500 },
    );
  }

  const response = NextResponse.json({ ok: true, email: user.email });
  response.cookies.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE,
  });
  await logAudit({
    admin: user,
    action: "admin.login",
    resource: "session",
  });
  return response;
}
