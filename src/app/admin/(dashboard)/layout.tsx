import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { verifySession } from "@/lib/server/session";
import { findUserById } from "@/lib/server/db";
import { isAdminUser } from "@/lib/server/adminAuth";
import { AdminShell } from "@/components/admin/AdminShell";

export const dynamic = "force-dynamic";

export default async function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const store = await cookies();
  const token = store.get("sf-session")?.value;
  if (!token) redirect("/admin/login");
  const session = await verifySession(token);
  if (!session) redirect("/admin/login");
  const user = await findUserById(session.sub).catch(() => null);
  if (!user || !isAdminUser(user)) redirect("/admin/login");

  return (
    <AdminShell
      admin={{
        firstName: user.first_name,
        lastName: user.last_name,
        email: user.email,
        role: user.role,
      }}
    >
      {children}
    </AdminShell>
  );
}