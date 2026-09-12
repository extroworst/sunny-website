"use client";

import { useEffect, useState } from "react";
import { api, Badge, Button, Card, ConfirmDialog, EmptyState, Field, IconButton, Input, PageHeader, Select, Spinner, Toggle, useToast } from "./ui";
import { cn } from "@/lib/cn";

type Disc = {
  id: string;
  code: string;
  type: "percent" | "fixed";
  value: number;
  active: number;
  starts_at: string | null;
  ends_at: string | null;
  min_order: number | null;
  usage_limit: number | null;
  usage_count: number;
  created_at: string;
};

const emptyForm = () => ({
  code: "", type: "percent" as "percent" | "fixed", value: "", active: true,
  startsAt: "", endsAt: "", minOrder: "", usageLimit: "",
});

export function DiscountsClient() {
  const { push } = useToast();
  const [rows, setRows] = useState<Disc[] | null>(null);
  const [form, setForm] = useState(emptyForm());
  const [editing, setEditing] = useState<Disc | null>(null);
  const [modal, setModal] = useState(false);
  const [busy, setBusy] = useState(false);
  const [toDelete, setToDelete] = useState<Disc | null>(null);
  const [error, setError] = useState("");

  async function load() {
    const data = await api<{ discounts: Disc[] }>("/api/admin/discounts");
    setRows(data.discounts);
  }

  useEffect(() => { load().catch((e) => setError((e as Error).message)); }, []);

  function openNew() { setEditing(null); setForm(emptyForm()); setModal(true); }
  function openEdit(d: Disc) {
    setEditing(d);
    setForm({
      code: d.code, type: d.type, value: String(d.value), active: d.active === 1,
      startsAt: d.starts_at ? d.starts_at.slice(0, 10) : "",
      endsAt: d.ends_at ? d.ends_at.slice(0, 10) : "",
      minOrder: d.min_order ? String(d.min_order) : "",
      usageLimit: d.usage_limit ? String(d.usage_limit) : "",
    });
    setModal(true);
  }

  async function save() {
    if (!form.code.trim()) { push("Code required", "err"); return; }
    const num = (s: string) => s === "" ? null : Number(s);
    setBusy(true);
    const payload = {
      code: form.code,
      type: form.type,
      value: Number(form.value) || 0,
      active: form.active,
      startsAt: form.startsAt ? `${form.startsAt}T00:00:00.000Z` : null,
      endsAt: form.endsAt ? `${form.endsAt}T23:59:59.000Z` : null,
      minOrder: num(form.minOrder),
      usageLimit: num(form.usageLimit),
    };
    try {
      if (editing) {
        await api(`/api/admin/discounts/${editing.id}`, { method: "PATCH", body: JSON.stringify(payload) });
        push("Discount updated");
      } else {
        await api("/api/admin/discounts", { method: "POST", body: JSON.stringify(payload) });
        push("Discount created");
      }
      setModal(false);
      await load();
    } catch (e) {
      push((e as Error).message, "err");
    } finally {
      setBusy(false);
    }
  }

  if (error) return <p className="text-sm text-red-700">{error}</p>;
  if (!rows) return <div className="flex justify-center py-20"><Spinner /></div>;

  return (
    <div>
      <PageHeader
        title="Discounts"
        description="Coupon codes for the storefront checkout."
        actions={<Button onClick={openNew}>+ New discount</Button>}
      />

      <Card>
        {rows.length === 0 ? (
          <EmptyState title="No discounts yet" />
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr>
                <th className="border-b border-line px-3 py-2 text-left text-[11px] font-semibold uppercase tracking-[0.12em] text-faint">Code</th>
                <th className="border-b border-line px-3 py-2 text-left text-[11px] font-semibold uppercase tracking-[0.12em] text-faint">Value</th>
                <th className="border-b border-line px-3 py-2 text-left text-[11px] font-semibold uppercase tracking-[0.12em] text-faint">Usage</th>
                <th className="border-b border-line px-3 py-2 text-left text-[11px] font-semibold uppercase tracking-[0.12em] text-faint">Valid</th>
                <th className="border-b border-line px-3 py-2 text-left text-[11px] font-semibold uppercase tracking-[0.12em] text-faint">Status</th>
                <th className="border-b border-line px-3 py-2 text-right text-[11px] font-semibold uppercase tracking-[0.12em] text-faint">Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((d) => (
                <tr key={d.id} className="hover:bg-stage/50">
                  <td className="border-b border-line px-3 py-3 font-mono text-sm font-bold uppercase text-ink">{d.code}</td>
                  <td className="border-b border-line px-3 py-3 tabular-nums text-ink-soft">
                    {d.type === "percent" ? `${d.value}%` : `₹${d.value}`}
                  </td>
                  <td className="border-b border-line px-3 py-3 tabular-nums text-ink-soft">
                    {d.usage_count}{d.usage_limit ? ` / ${d.usage_limit}` : ""}
                  </td>
                  <td className="border-b border-line px-3 py-3 text-xs text-ink-soft">
                    {d.min_order ? `min ₹${d.min_order} · ` : ""}
                    {d.starts_at ? new Date(d.starts_at).toLocaleDateString() : "any"} → {d.ends_at ? new Date(d.ends_at).toLocaleDateString() : "∞"}
                  </td>
                  <td className="border-b border-line px-3 py-3"><Badge tone={d.active === 1 ? "green" : "neutral"}>{d.active === 1 ? "active" : "inactive"}</Badge></td>
                  <td className="border-b border-line px-3 py-3 text-right">
                    <IconButton title="Edit" onClick={() => openEdit(d)}>✎</IconButton>
                    <IconButton title="Delete" className="ml-1 hover:border-red-300 hover:text-red-600" onClick={() => setToDelete(d)}>✕</IconButton>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>

      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-night/50" onClick={() => setModal(false)} />
          <div className="relative w-full max-w-md rounded-lg border border-line bg-porcelain p-5">
            <h3 className="font-display text-lg text-ink">{editing ? "Edit discount" : "New discount"}</h3>
            <div className="mt-4 space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <Field label="Code">
                  <Input
                    value={form.code}
                    onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
                    placeholder="WELCOME10"
                    className="font-mono uppercase"
                  />
                </Field>
                <Field label="Type">
                  <Select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value as "percent" | "fixed" })}>
                    <option value="percent">Percentage (%)</option>
                    <option value="fixed">Fixed amount (₹)</option>
                  </Select>
                </Field>
                <Field label="Value">
                  <Input type="number" min={0} value={form.value} onChange={(e) => setForm({ ...form, value: e.target.value })} placeholder={form.type === "percent" ? "10" : "100"} />
                </Field>
                <Field label="Minimum order (₹)">
                  <Input type="number" min={0} value={form.minOrder} onChange={(e) => setForm({ ...form, minOrder: e.target.value })} placeholder="499" />
                </Field>
                <Field label="Starts">
                  <Input type="date" value={form.startsAt} onChange={(e) => setForm({ ...form, startsAt: e.target.value })} />
                </Field>
                <Field label="Ends">
                  <Input type="date" value={form.endsAt} onChange={(e) => setForm({ ...form, endsAt: e.target.value })} />
                </Field>
                <Field label="Usage limit">
                  <Input type="number" min={0} value={form.usageLimit} onChange={(e) => setForm({ ...form, usageLimit: e.target.value })} placeholder="unlimited" />
                </Field>
                <div className="flex items-end pb-2">
                  <Toggle checked={form.active} onChange={(b) => setForm({ ...form, active: b })} label="Active" />
                </div>
              </div>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <Button variant="ghost" onClick={() => setModal(false)}>Cancel</Button>
              <Button onClick={save} loading={busy}>{editing ? "Save changes" : "Create"}</Button>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(toDelete)}
        title={`Delete code "${toDelete?.code}"?`}
        message="The coupon will be removed. Orders already using it are unaffected."
        danger
        confirmLabel="Delete"
        onConfirm={async () => {
          if (!toDelete) return;
          try {
            await api(`/api/admin/discounts/${toDelete.id}`, { method: "DELETE" });
            push("Discount deleted");
            await load();
          } catch (e) {
            push((e as Error).message, "err");
          }
          setToDelete(null);
        }}
        onClose={() => setToDelete(null)}
      />
    </div>
  );
}