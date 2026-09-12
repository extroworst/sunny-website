import { NextResponse } from "next/server";
import { requireAdmin, requireAdminMutation, isAdminUser } from "@/lib/server/adminAuth";
import { findUserById, setUserRole, db, type UserRole } from "@/lib/server/db";
import { logAudit } from "@/lib/server/audit";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

async function activeAdminCount(): Promise<number> {
  const r = await db()
    .prepare("SELECT COUNT(*) AS c FROM users WHERE role = 'ADMIN' AND is_active = 1")
    .first<{ c: number }>();
  return r?.c ?? 0;
}

/**
 * Edit an admin account: change active state or demote the role.
 * Guards: you cannot edit yourself; you cannot deactivate/demote the last
 * active admin. (Both actions would lock everyone out.)
 */
export async function PATCH(request: Request, { params }: Ctx) {
  const { error, admin: actingAdmin } = await requireAdminMutation(request);
  if (error || !actingAdmin) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  const { id } = await params;
  const target = await findUserById(id);
  if (!target) return NextResponse.json({ error: "Account not found." }, { status: 404 });

  let body: { isActive?: boolean; role?: UserRole };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  if (actingAdmin?.id === target.id) {
    return NextResponse.json({ error: "You cannot change your own admin account from here." }, { status: 409 });
  }
  if (!isAdminUser(target)) {
    return NextResponse.json({ error: "Account is not an admin." }, { status: 409 });
  }

  const nextActive = body.isActive !== undefined ? (body.isActive ? 1 : 0) : target.is_active;
  const nextRole = body.role ?? (target.role as UserRole);

  if (nextActive === 0 || nextRole === "CUSTOMER") {
    const activeNow = target.is_active === 1 && target.role === "ADMIN" ? 1 : 0;
    const wouldDisableActive = activeNow === 1;
    if (wouldDisableActive) {
      const total = await activeAdminCount();
      if (total <= 1) {
        return NextResponse.json(
          { error: "Cannot remove the last active admin. Create another admin first." },
          { status: 409 },
        );
      }
    }
  }

  await setUserRole(target.id, nextRole, nextActive);
  await logAudit({
    admin: actingAdmin,
    action: nextActive === 0 ? "admin.deactivated" : nextRole === "ADMIN" ? "admin.edited" : "admin.removed",
    resource: "admin_user",
    resourceId: target.id,
    detail: `${target.email} → role ${nextRole}, active ${nextActive}`,
  });
  return NextResponse.json({ ok: true });
}