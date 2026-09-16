"use client";

import { useEffect, useState } from "react";
import { Copy, Plus, RotateCcw, Trash2 } from "lucide-react";
import { api, Badge, Button, Card, ConfirmDialog, Dialog, EmptyState, Field, IconButton, Input, PageHeader, Spinner, Table, Td, Th, useToast } from "./ui";

const SCOPES = [
  { value: "products:read", label: "Products · read" },
  { value: "products:write", label: "Products · write" },
  { value: "inventory:read", label: "Inventory · read" },
  { value: "inventory:write", label: "Inventory · write" },
  { value: "orders:read", label: "Orders · read" },
  { value: "orders:write", label: "Orders · write" },
  { value: "customers:read", label: "Customers · read" },
  { value: "analytics:read", label: "Analytics · read" },
] as const;

type KeyRow = {
  id: string;
  name: string;
  description: string | null;
  key_prefix: string;
  scopes: string;
  created_by: string | null;
  created_at: string;
  expires_at: string | null;
  revoked_at: string | null;
  last_used_at: string | null;
};

export function ApiKeysClient() {
  const { push } = useToast();
  const [keys, setKeys] = useState<KeyRow[] | null>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [scopes, setScopes] = useState<string[]>(["products:read"]);
  const [expiry, setExpiry] = useState("");
  const [createModal, setCreateModal] = useState(false);
  const [secret, setSecret] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [toRevoke, setToRevoke] = useState<KeyRow | null>(null);
  const [error, setError] = useState("");

  async function load() {
    const data = await api<{ keys: KeyRow[] }>("/api/admin/api-keys");
    setKeys(data.keys);
  }

  useEffect(() => { load().catch((e) => setError((e as Error).message)); }, []);

  function toggleScope(s: string) {
    setScopes((prev) => prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]);
  }

  async function create() {
    if (!name.trim()) { push("Name required", "err"); return; }
    setBusy(true);
    try {
      const data = await api<{ secret: string }>("/api/admin/api-keys", {
        method: "POST",
        body: JSON.stringify({ name, description, scopes, expiresAt: expiry ? `${expiry}T23:59:59.000Z` : null }),
      });
      setCreateModal(false);
      setName(""); setDescription(""); setScopes(["products:read"]); setExpiry("");
      setSecret(data.secret);
      await load();
    } catch (e) {
      push((e as Error).message, "err");
    } finally {
      setBusy(false);
    }
  }

  async function rotate(k: KeyRow) {
    try {
      const data = await api<{ secret: string }>(`/api/admin/api-keys/${k.id}`, {
        method: "PATCH",
        body: JSON.stringify({ scopes: JSON.parse(k.scopes ?? "[]") }),
      });
      await load();
      push("Key rotated — old key is now revoked");
      setSecret(data.secret);
    } catch (e) {
      push((e as Error).message, "err");
    }
  }

  if (error) return <p className="text-sm text-red-700">{error}</p>;
  if (!keys) return <div className="flex justify-center py-20"><Spinner /></div>;

  return (
    <div>
      <PageHeader
        title="API keys"
        description="Machine access with named scopes. Secrets start with sk_live_ and are shown only once."
        actions={<Button onClick={() => setCreateModal(true)}><Plus className="size-4" aria-hidden /> New key</Button>}
      />

      <Card>
        {keys.length === 0 ? (
          <EmptyState title="No API keys yet" hint="Create one to connect integrations (products, inventory, orders)." />
        ) : (
          <>
            <ul className="divide-y divide-line md:hidden">
              {keys.map((k) => {
                const revoked = Boolean(k.revoked_at);
                const expired = k.expires_at && k.expires_at < new Date().toISOString();
                return (
                  <li key={k.id} className="flex items-center justify-between gap-2 p-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-ink">{k.name}</p>
                      <p className="truncate font-mono text-[11px] text-faint">{k.key_prefix}</p>
                      <div className="mt-1">
                        <Badge tone={revoked ? "red" : expired ? "amber" : "green"}>{revoked ? "revoked" : expired ? "expired" : "active"}</Badge>
                      </div>
                    </div>
                    <div className="flex shrink-0 gap-1">
                      {!revoked && !expired && (
                        <IconButton title="Rotate" aria-label={`Rotate ${k.name}`} onClick={() => rotate(k)}><RotateCcw aria-hidden /></IconButton>
                      )}
                      <IconButton title="Revoke" aria-label={`Revoke ${k.name}`} className="hover:border-red-300 hover:text-red-600" onClick={() => setToRevoke(k)}><Trash2 aria-hidden /></IconButton>
                    </div>
                  </li>
                );
              })}
            </ul>
            <div className="hidden md:block">
              <Table>
                <thead>
                  <tr>
                    <Th>Key</Th>
                    <Th>Scopes</Th>
                    <Th>Last used</Th>
                    <Th>State</Th>
                    <Th className="text-right">Actions</Th>
                  </tr>
                </thead>
                <tbody>
                  {keys.map((k) => {
                    const kscopes = (JSON.parse(k.scopes ?? "[]") as string[]).slice(0, 3);
                    const revoked = Boolean(k.revoked_at);
                    const expired = k.expires_at && k.expires_at < new Date().toISOString();
                    return (
                      <tr key={k.id} className="hover:bg-stage/50">
                        <Td>
                          <span className="font-semibold text-ink">{k.name}</span>
                          <span className="block font-mono text-xs text-faint">{k.key_prefix}</span>
                          {k.expires_at && <span className="block text-[11px] text-faint">expires {new Date(k.expires_at).toLocaleDateString()}</span>}
                        </Td>
                        <Td>
                          <div className="flex flex-wrap gap-1">
                            {kscopes.map((s) => <Badge key={s} tone="neutral">{s}</Badge>)}
                            {kscopes.length < (JSON.parse(k.scopes ?? "[]") as string[]).length && <Badge tone="neutral">+…</Badge>}
                          </div>
                        </Td>
                        <Td className="text-xs text-ink-soft">{k.last_used_at ? new Date(k.last_used_at).toLocaleString() : "never"}</Td>
                        <Td>
                          <Badge tone={revoked ? "red" : expired ? "amber" : "green"}>{revoked ? "revoked" : expired ? "expired" : "active"}</Badge>
                        </Td>
                        <Td className="text-right">
                          <div className="flex justify-end gap-1">
                            {!revoked && !expired && (
                              <IconButton title="Rotate" onClick={() => rotate(k)}><RotateCcw aria-hidden /></IconButton>
                            )}
                            <IconButton title="Revoke" className="hover:border-red-300 hover:text-red-600" onClick={() => setToRevoke(k)}><Trash2 aria-hidden /></IconButton>
                          </div>
                        </Td>
                      </tr>
                    );
                  })}
                </tbody>
              </Table>
            </div>
          </>
        )}
      </Card>

      <Dialog open={createModal} onClose={() => setCreateModal(false)} title="New API key">
        <div className="space-y-3">
          <Field label="Name"><Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Shopify sync" /></Field>
          <Field label="Description"><Input value={description} onChange={(e) => setDescription(e.target.value)} /></Field>
          <Field label="Expires" hint="Leave blank for no expiry."><Input type="date" value={expiry} onChange={(e) => setExpiry(e.target.value)} /></Field>
          <div className="space-y-1.5">
            <span className="text-xs font-semibold text-ink">Scopes</span>
            {SCOPES.map((s) => (
              <label key={s.value} className="flex min-h-11 cursor-pointer items-center gap-2 text-sm text-ink">
                <input type="checkbox" className="size-5 shrink-0 accent-[#ef1626]" checked={scopes.includes(s.value)} onChange={() => toggleScope(s.value)} />
                {s.label}
              </label>
            ))}
          </div>
        </div>
        <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button variant="ghost" onClick={() => setCreateModal(false)}>Cancel</Button>
          <Button onClick={create} loading={busy}>Create key</Button>
        </div>
      </Dialog>

      <Dialog open={Boolean(secret)} onClose={() => setSecret(null)} title="Copy your secret now">
        {secret && (
          <>
            <p className="text-sm text-ink-soft">
              The secret is <span className="font-semibold text-sun">shown only once</span>. Store it somewhere safe —
              after you close this box it can never be retrieved again (only the hash is kept).
            </p>
            <div className="mt-3 flex flex-col gap-2 rounded-md border border-line bg-stage p-3 sm:flex-row sm:items-center">
              <code className="min-w-0 flex-1 break-all font-mono text-xs text-ink">{secret}</code>
              <Button
                size="sm"
                onClick={() => {
                  navigator.clipboard.writeText(secret).then(() => push("Copied")).catch(() => {});
                }}
              >
                <Copy className="size-4" aria-hidden /> Copy
              </Button>
            </div>
            <div className="mt-4 flex justify-end">
              <Button onClick={() => setSecret(null)}>Done</Button>
            </div>
          </>
        )}
      </Dialog>

      <ConfirmDialog
        open={Boolean(toRevoke)}
        title={`Revoke "${toRevoke?.name}"?`}
        message="Any integration using this key will stop working immediately."
        danger
        confirmLabel="Revoke"
        onConfirm={async () => {
          if (!toRevoke) return;
          try {
            await api(`/api/admin/api-keys/${toRevoke.id}`, { method: "DELETE" });
            push("Key revoked");
            await load();
          } catch (e) {
            push((e as Error).message, "err");
          }
          setToRevoke(null);
        }}
        onClose={() => setToRevoke(null)}
      />
    </div>
  );
}