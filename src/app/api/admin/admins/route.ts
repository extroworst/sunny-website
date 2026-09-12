import { NextResponse } from "next/server";
import { requireAdmin, requireAdminMutation } from "@/lib/server/adminAuth";
import { findUserByEmail, createUser, setUserRole, listAdminUsers, type D1User } from "@/lib/server/db";
import { hashPassword } from "@/lib/server/password";
import { validEmail } from "@/lib/server/util";
import { logAudit } from "@/lib/server/audit";

export const dynamic = "force-dynamic";

type PublicAdmin = Omit<D1User, "password_hash">;

function toPublic(list: D1User[]): PublicAdmin[] {
  return list.map(({ password_hash: _ph, ...rest }) => rest);
}

export async function GET(request: Request) {
  const { error } = await requireAdmin(request);
  if (error) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  return NextResponse.json({ admins: toPublic(await listAdminUsers()) });
}

export async function POST(request: Request) {
  const { error, admin } = await requireAdminMutation(request);
  if (error || !admin) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  let body: { email?: string; firstName?: string; lastName?: string; password?: string };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  const email = body.email?.trim().toLowerCase() ?? "";
  if (!validEmail(email)) return NextResponse.json({ error: "A valid email is required." }, { status: 422 });

  const existing = await findUserByEmail(email);
  if (existing) {
    if (existing.role === "ADMIN") {
      return NextResponse.json({ error: "That account is already an admin." }, { status: 409 });
    }
    await setUserRole(existing.id, "ADMIN", 1);
    await logAudit({
      admin,
      action: "admin.created",
      resource: "admin_user",
      resourceId: existing.id,
      detail: `Promoted ${email} to admin`,
    });
    return NextResponse.json({ ok: true, message: "Account promoted to admin." });
  }

  const password = body.password ?? "";
  if (password.length < 8) {
    return NextResponse.json({ error: "Password must be at least 8 characters." }, { status: 422 });
  }
  const user = await createUser({
    firstName: body.firstName?.trim() || "Sunny",
    lastName: body.lastName?.trim() || "Admin",
    email,
    passwordHash: await hashPassword(password),
  });
  await setUserRole(user.id, "ADMIN", 1);
  await logAudit({
    admin,
    action: "admin.created",
    resource: "admin_user",
    resourceId: user.id,
    detail: `Created admin ${email}`,
  });
  return NextResponse.json({ ok: true, message: "Admin created." }, { status: 201 });
}