"use client";

import { useEffect, useState } from "react";
import { api, Badge, Button, Card, ConfirmDialog, EmptyState, Field, IconButton, Input, PageHeader, Spinner, Toggle, useToast } from "./ui";

type Admin = {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  role: string;
  is_active: number;
  created_at: string;
};

export function SecurityClient() {
  const { push } = useToast();
  const [admins, setAdmins] = useState<Admin[] | null>(null);
  const [email, setEmail] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [confirm, setConfirm] = useState<{ admin: Admin; deactivate: boolean } | null>(null);
  const [error, setError] = useState("");

  async function load() {
    const data = await api<{ admins: Admin[] }>("/api/admin/admins");
    setAdmins(data.admins);
  }

  useEffect(() => { load().catch((e) => setError((e as Error).message)); }, []);

  async function add() {
    if (!email.includes("@")) { push("Valid email required", "err"); return; }
    setBusy(true);
    try {
      const res = await api<{ message?: string; error?: string }>("/api/admin/admins", {
        method: "POST",
        body: JSON.stringify({ email, firstName, lastName, password }),
      });
      push(res.message ?? "Admin added");
      setEmail(""); setFirstName(""); setLastName(""); setPassword("");
      await load();
    } catch (e) {
      push((e as Error).message, "err");
    } finally {
      setBusy(false);
    }
  }

  if (error) return <p className="text-sm text-red-700">{error}</p>;
  if (!admins) return <div className="flex justify-center py-20"><Spinner /></div>;

  return (
    <div>
      <PageHeader title="Admin users" description="Who can sign in to the admin portal. You can’t disable your own account." />

      <Card className="mb-5 p-4">
        <h2 className="mb-3 text-sm font-semibold text-ink">Add an admin</h2>
        <div className="grid gap-3 md:grid-cols-5">
          <Field label="Email"><Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@company.in" /></Field>
          <Field label="First name"><Input value={firstName} onChange={(e) => setFirstName(e.target.value)} /></Field>
          <Field label="Last name"><Input value={lastName} onChange={(e) => setLastName(e.target.value)} /></Field>
          <Field label="Password" hint="min 8 chars — required for new accounts"><Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} /></Field>
          <div className="flex items-end"><Button onClick={add} loading={busy}>+ Add admin</Button></div>
        </div>
        <p className="mt-2 text-xs text-faint">Existing accounts outside the store find their role and password untouched.</p>
      </Card>

      <Card>
        {admins.length === 0 ? (
          <EmptyState title="No admins" />
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr>
                <th className="border-b border-line px-3 py-2 text-left text-[11px] font-semibold uppercase tracking-[0.12em] text-faint">Admin</th>
                <th className="border-b border-line px-3 py-2 text-left text-[11px] font-semibold uppercase tracking-[0.12em] text-faint">Role</th>
                <th className="border-b border-line px-3 py-2 text-left text-[11px] font-semibold uppercase tracking-[0.12em] text-faint">Joined</th>
                <th className="border-b border-line px-3 py-2 text-left text-[11px] font-semibold uppercase tracking-[0.12em] text-faint">Active</th>
                <th className="border-b border-line px-3 py-2 text-right text-[11px] font-semibold uppercase tracking-[0.12em] text-faint">Actions</th>
              </tr>
            </thead>
            <tbody>
              {admins.map((a) => (
                <tr key={a.id} className="hover:bg-stage/50">
                  <td className="border-b border-line px-3 py-3">
                    <span className="font-semibold text-ink">{a.first_name} {a.last_name}</span>
                    <span className="block text-xs text-faint">{a.email}</span>
                  </td>
                  <td className="border-b border-line px-3 py-3"><Badge tone="sun">ADMIN</Badge></td>
                  <td className="border-b border-line px-3 py-3 text-xs text-ink-soft">{new Date(a.created_at).toLocaleDateString()}</td>
                  <td className="border-b border-line px-3 py-3">
                    <Toggle checked={a.is_active === 1} onChange={(b) => setConfirm({ admin: a, deactivate: !b })} />
                  </td>
                  <td className="border-b border-line px-3 py-3 text-right">
                    <IconButton title="Deactivate" className="hover:border-red-300 hover:text-red-600" onClick={() => setConfirm({ admin: a, deactivate: true })}>✕</IconButton>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>

      <ConfirmDialog
        open={Boolean(confirm)}
        title={confirm?.deactivate ? `Deactivate "${confirm?.admin.email}"?` : `Reactivate "${confirm?.admin.email}"?`}
        message={confirm?.deactivate
          ? "They will be signed out everywhere immediately and cannot sign in until reactivated."
          : "The account will regain admin access."}
        danger={Boolean(confirm?.deactivate)}
        confirmLabel={confirm?.deactivate ? "Deactivate" : "Reactivate"}
        onConfirm={async () => {
          if (!confirm) return;
          try {
            await api(`/api/admin/admins/${confirm.admin.id}`, {
              method: "PATCH",
              body: JSON.stringify({ isActive: !confirm.deactivate }),
            });
            push(confirm.deactivate ? "Admin deactivated" : "Admin reactivated");
            await load();
          } catch (e) {
            push((e as Error).message, "err");
          }
          setConfirm(null);
        }}
        onClose={() => setConfirm(null)}
      />
    </div>
  );
}