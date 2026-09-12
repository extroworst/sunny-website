"use client";

import { useEffect, useState } from "react";
import { api, Badge, Button, Card, ConfirmDialog, EmptyState, Field, IconButton, Input, PageHeader, Spinner, useToast } from "./ui";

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
        actions={<Button onClick={() => setCreateModal(true)}>+ New key</Button>}
      />

      <Card>
        {keys.length === 0 ? (
          <EmptyState title="No API keys yet" hint="Create one to connect integrations (products, inventory, orders)." />
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr>
                <th className="border-b border-line px-3 py-2 text-left text-[11px] font-semibold uppercase tracking-[0.12em] text-faint">Key</th>
                <th className="border-b border-line px-3 py-2 text-left text-[11px] font-semibold uppercase tracking-[0.12em] text-faint">Scopes</th>
                <th className="border-b border-line px-3 py-2 text-left text-[11px] font-semibold uppercase tracking-[0.12em] text-faint">Last used</th>
                <th className="border-b border-line px-3 py-2 text-left text-[11px] font-semibold uppercase tracking-[0.12em] text-faint">State</th>
                <th className="border-b border-line px-3 py-2 text-right text-[11px] font-semibold uppercase tracking-[0.12em] text-faint">Actions</th>
              </tr>
            </thead>
            <tbody>
              {keys.map((k) => {
                const kscopes = (JSON.parse(k.scopes ?? "[]") as string[]).slice(0, 3);
                const revoked = Boolean(k.revoked_at);
                const expired = k.expires_at && k.expires_at < new Date().toISOString();
                return (
                  <tr key={k.id} className="hover:bg-stage/50">
                    <td className="border-b border-line px-3 py-3">
                      <span className="font-semibold text-ink">{k.name}</span>
                      <span className="block font-mono text-xs text-faint">{k.key_prefix}</span>
                      {k.expires_at && <span className="block text-[11px] text-faint">expires {new Date(k.expires_at).toLocaleDateString()}</span>}
                    </td>
                    <td className="border-b border-line px-3 py-3">
                      <div className="flex flex-wrap gap-1">
                        {kscopes.map((s) => <Badge key={s} tone="neutral">{s}</Badge>)}
                        {kscopes.length < (JSON.parse(k.scopes ?? "[]") as string[]).length && <Badge tone="neutral">+…</Badge>}
                      </div>
                    </td>
                    <td className="border-b border-line px-3 py-3 text-xs text-ink-soft">{k.last_used_at ? new Date(k.last_used_at).toLocaleString() : "never"}</td>
                    <td className="border-b border-line px-3 py-3">
                      <Badge tone={revoked ? "red" : expired ? "amber" : "green"}>{revoked ? "revoked" : expired ? "expired" : "active"}</Badge>
                    </td>
                    <td className="border-b border-line px-3 py-3 text-right">
                      {!revoked && !expired && (
                        <IconButton title="Rotate" className="mr-1" onClick={() => rotate(k)}>⟳</IconButton>
                      )}
                      <IconButton title="Revoke" className="hover:border-red-300 hover:text-red-600" onClick={() => setToRevoke(k)}>✕</IconButton>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </Card>

      {createModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-night/50" onClick={() => setCreateModal(false)} />
          <div className="relative w-full max-w-md rounded-lg border border-line bg-porcelain p-5">
            <h3 className="font-display text-lg text-ink">New API key</h3>
            <div className="mt-4 space-y-3">
              <Field label="Name"><Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Shopify sync" /></Field>
              <Field label="Description"><Input value={description} onChange={(e) => setDescription(e.target.value)} /></Field>
              <Field label="Expires" hint="Leave blank for no expiry."><Input type="date" value={expiry} onChange={(e) => setExpiry(e.target.value)} /></Field>
              <div className="space-y-1.5">
                <span className="text-xs font-semibold text-ink">Scopes</span>
                {SCOPES.map((s) => (
                  <label key={s.value} className="flex items-center gap-2 text-sm text-ink">
                    <input type="checkbox" className="size-4 accent-[#ef1626]" checked={scopes.includes(s.value)} onChange={() => toggleScope(s.value)} />
                    {s.label}
                  </label>
                ))}
              </div>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <Button variant="ghost" onClick={() => setCreateModal(false)}>Cancel</Button>
              <Button onClick={create} loading={busy}>Create key</Button>
            </div>
          </div>
        </div>
      )}

      {secret && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-night/50" />
          <div className="relative w-full max-w-md rounded-lg border border-line bg-porcelain p-5">
            <h3 className="font-display text-lg text-ink">Copy your secret now</h3>
            <p className="mt-2 text-sm text-ink-soft">
              The secret is <span className="font-semibold text-sun">shown only once</span>. Store it somewhere safe —
              after you close this box it can never be retrieved again (only the hash is kept).
            </p>
            <div className="mt-3 flex items-center gap-2 rounded-md border border-line bg-stage p-3">
              <code className="flex-1 break-all font-mono text-xs text-ink">{secret}</code>
              <Button
                size="sm"
                onClick={() => {
                  navigator.clipboard.writeText(secret).then(() => push("Copied")).catch(() => {});
                }}
              >
                Copy
              </Button>
            </div>
            <div className="mt-4 flex justify-end">
              <Button onClick={() => setSecret(null)}>Done</Button>
            </div>
          </div>
        </div>
      )}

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