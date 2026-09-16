import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { verifySession, SESSION_COOKIE } from "@/lib/server/session";
import { resolveAdminFromSubject } from "@/lib/server/adminAuth";
import { AdminShell } from "@/components/admin/AdminShell";
import { ToastProvider } from "@/components/admin/ui";

export const dynamic = "force-dynamic";

export default async function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (!token) redirect("/admin/login");
  const session = await verifySession(token);
  if (!session) redirect("/admin/login");
  const user = await resolveAdminFromSubject(session.sub);
  if (!user) redirect("/admin/login");

  return (
    <ToastProvider>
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
    </ToastProvider>
  );
}
