"use client";

import { useEffect, useState } from "react";
import { Plus, UserCheck, UserX } from "lucide-react";
import { api, Badge, Button, Card, ConfirmDialog, EmptyState, Field, IconButton, Input, PageHeader, Spinner, Table, Td, Th, Toggle, useToast } from "./ui";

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
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">
          <Field label="Email"><Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@company.in" autoComplete="off" /></Field>
          <Field label="First name"><Input value={firstName} onChange={(e) => setFirstName(e.target.value)} autoComplete="off" /></Field>
          <Field label="Last name"><Input value={lastName} onChange={(e) => setLastName(e.target.value)} autoComplete="off" /></Field>
          <Field label="Password" hint="min 8 chars — required for new accounts"><Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" /></Field>
          <div className="flex items-end sm:col-span-2 xl:col-span-1"><Button onClick={add} loading={busy} className="w-full sm:w-auto"><Plus className="size-4" aria-hidden /> Add admin</Button></div>
        </div>
        <p className="mt-2 text-xs text-faint">Existing accounts outside the store find their role and password untouched.</p>
      </Card>

      <Card>
        {admins.length === 0 ? (
          <EmptyState title="No admins" />
        ) : (
          <>
            <ul className="divide-y divide-line md:hidden">
              {admins.map((a) => (
                <li key={a.id} className="flex items-center justify-between gap-2 p-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-ink">{a.first_name} {a.last_name}</p>
                    <p className="truncate text-xs text-faint">{a.email}</p>
                    <div className="mt-1 flex gap-1">
                      <Badge tone="sun">ADMIN</Badge>
                      <Badge tone={a.is_active === 1 ? "green" : "neutral"}>{a.is_active === 1 ? "active" : "inactive"}</Badge>
                    </div>
                  </div>
                  <IconButton
                    title={a.is_active === 1 ? "Deactivate" : "Reactivate"}
                    aria-label={`${a.is_active === 1 ? "Deactivate" : "Reactivate"} ${a.email}`}
                    className="shrink-0 hover:border-red-300 hover:text-red-600"
                    onClick={() => setConfirm({ admin: a, deactivate: a.is_active === 1 })}
                  >
                    {a.is_active === 1 ? <UserX aria-hidden /> : <UserCheck aria-hidden />}
                  </IconButton>
                </li>
              ))}
            </ul>
            <div className="hidden md:block">
              <Table>
                <thead>
                  <tr>
                    <Th>Admin</Th>
                    <Th>Role</Th>
                    <Th>Joined</Th>
                    <Th>Active</Th>
                    <Th className="text-right">Actions</Th>
                  </tr>
                </thead>
                <tbody>
                  {admins.map((a) => (
                    <tr key={a.id} className="hover:bg-stage/50">
                      <Td>
                        <span className="font-semibold text-ink">{a.first_name} {a.last_name}</span>
                        <span className="block break-all text-xs text-faint">{a.email}</span>
                      </Td>
                      <Td><Badge tone="sun">ADMIN</Badge></Td>
                      <Td className="text-xs text-ink-soft">{new Date(a.created_at).toLocaleDateString()}</Td>
                      <Td>
                        <Toggle checked={a.is_active === 1} onChange={(b) => setConfirm({ admin: a, deactivate: !b })} />
                      </Td>
                      <Td className="text-right">
                        <IconButton title={a.is_active === 1 ? "Deactivate" : "Reactivate"} className="hover:border-red-300 hover:text-red-600" onClick={() => setConfirm({ admin: a, deactivate: a.is_active === 1 })}>
                          {a.is_active === 1 ? <UserX aria-hidden /> : <UserCheck aria-hidden />}
                        </IconButton>
                      </Td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </div>
          </>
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