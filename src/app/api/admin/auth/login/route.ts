import { NextResponse } from "next/server";
import { verifyPassword } from "@/lib/server/password";
import { createSession, SESSION_COOKIE, SESSION_MAX_AGE } from "@/lib/server/session";
import { findUserByEmail } from "@/lib/server/db";
import { isAdminUser } from "@/lib/server/adminAuth";
import { logAudit } from "@/lib/server/audit";

type Body = { email?: string; password?: string };

/**
 * Admin sign in. Uses the SAME users table / password hash as the storefront,
 * but additionally requires role = ADMIN and an active account. A customer
 * account is explicitly rejected (403, never a session).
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
  if (!email || !password) {
    return NextResponse.json({ error: "Email or password is incorrect." }, { status: 401 });
  }

  const user = await findUserByEmail(email);
  if (!user || !(await verifyPassword(password, user.password_hash))) {
    return NextResponse.json({ error: "Email or password is incorrect." }, { status: 401 });
  }

  if (!isAdminUser(user)) {
    return NextResponse.json({ error: "Access denied. This account has no admin access." }, { status: 403 });
  }

  const token = await createSession(user.id);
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