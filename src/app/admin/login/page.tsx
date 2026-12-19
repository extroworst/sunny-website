import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { verifySession, SESSION_COOKIE } from "@/lib/server/session";
import { resolveAdminFromSubject } from "@/lib/server/adminAuth";
import { LoginForm } from "@/components/admin/LoginForm";
import { getDevAdminEmail, isDevAdminRuntime } from "@/lib/server/demoAdmin";

export const dynamic = "force-dynamic";

export default async function AdminLoginPage() {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (token) {
    const session = await verifySession(token);
    if (session) {
      const user = await resolveAdminFromSubject(session.sub);
      if (user) redirect("/admin");
    }
  }

  const showDevHint = isDevAdminRuntime();
  const devEmail = showDevHint ? getDevAdminEmail() : null;

  return (
    <main className="flex min-h-screen items-center justify-center bg-fog p-6">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <span className="mx-auto flex size-12 items-center justify-center rounded-xl bg-sun text-xl font-bold text-white">
            S
          </span>
          <h1 className="mt-4 font-display text-2xl tracking-tight text-ink">Sunny Admin</h1>
          <p className="mt-1 text-sm text-ink-soft">Sign in to manage the store</p>
        </div>
        <div className="rounded-lg border border-line bg-porcelain p-6 shadow-sm">
          <LoginForm devPasswordless={showDevHint} />
          {devEmail ? (
            <p className="mt-4 rounded-md bg-stage px-3 py-2 text-[11px] leading-relaxed text-ink-soft">
              Local development admin email:{" "}
              <span className="font-semibold text-ink">{devEmail}</span>
              <br />
              Leave the password blank to sign in locally, or use{" "}
              <code>ADMIN_DEV_PASSWORD</code> from{" "}
              <span className="font-semibold text-ink">.dev.vars</span>. Seed with{" "}
              <code>node scripts/seed-dev-admin.mjs</code>.
            </p>
          ) : null}
        </div>
      </div>
    </main>
  );
}
