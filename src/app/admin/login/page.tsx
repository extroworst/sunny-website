import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { verifySession } from "@/lib/server/session";
import { findUserById } from "@/lib/server/db";
import { isAdminUser } from "@/lib/server/adminAuth";
import { LoginForm } from "@/components/admin/LoginForm";

export const dynamic = "force-dynamic";

export default async function AdminLoginPage() {
  const store = await cookies();
  const token = store.get("sf-session")?.value;
  if (token) {
    const session = await verifySession(token);
    if (session) {
      const user = await findUserById(session.sub).catch(() => null);
      if (isAdminUser(user)) redirect("/admin");
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-fog p-6">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <span className="mx-auto flex size-12 items-center justify-center rounded-xl bg-sun text-xl font-bold text-white">S</span>
          <h1 className="mt-4 font-display text-2xl tracking-tight text-ink">Sunny Admin</h1>
          <p className="mt-1 text-sm text-ink-soft">Sign in to manage the store</p>
        </div>
        <div className="rounded-lg border border-line bg-porcelain p-6 shadow-sm">
          <LoginForm />
        </div>
      </div>
    </main>
  );
}