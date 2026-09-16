"use client";

import { useEffect, useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { api, Badge, Button, Card, ConfirmDialog, Dialog, EmptyState, Field, IconButton, Input, PageHeader, Select, Spinner, Table, Td, Th, Toggle, useToast } from "./ui";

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
        actions={<Button onClick={openNew}><Plus className="size-4" aria-hidden /> New discount</Button>}
      />

      <Card>
        {rows.length === 0 ? (
          <EmptyState title="No discounts yet" />
        ) : (
          <>
            <ul className="divide-y divide-line md:hidden">
              {rows.map((d) => (
                <li key={d.id} className="flex items-center justify-between gap-2 p-3">
                  <div className="min-w-0">
                    <p className="truncate font-mono text-sm font-bold uppercase text-ink">{d.code}</p>
                    <p className="text-xs tabular-nums text-ink-soft">
                      {d.type === "percent" ? `${d.value}%` : `₹${d.value}`} · used {d.usage_count}{d.usage_limit ? ` / ${d.usage_limit}` : ""}
                    </p>
                    <div className="mt-1">
                      <Badge tone={d.active === 1 ? "green" : "neutral"}>{d.active === 1 ? "active" : "inactive"}</Badge>
                    </div>
                  </div>
                  <div className="flex shrink-0 gap-1">
                    <IconButton title="Edit" aria-label={`Edit ${d.code}`} onClick={() => openEdit(d)}><Pencil aria-hidden /></IconButton>
                    <IconButton title="Delete" aria-label={`Delete ${d.code}`} className="hover:border-red-300 hover:text-red-600" onClick={() => setToDelete(d)}><Trash2 aria-hidden /></IconButton>
                  </div>
                </li>
              ))}
            </ul>
            <div className="hidden md:block">
              <Table>
                <thead>
                  <tr>
                    <Th>Code</Th>
                    <Th>Value</Th>
                    <Th>Usage</Th>
                    <Th>Valid</Th>
                    <Th>Status</Th>
                    <Th className="text-right">Actions</Th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((d) => (
                    <tr key={d.id} className="hover:bg-stage/50">
                      <Td className="font-mono font-bold uppercase text-ink">{d.code}</Td>
                      <Td className="tabular-nums text-ink-soft">
                        {d.type === "percent" ? `${d.value}%` : `₹${d.value}`}
                      </Td>
                      <Td className="tabular-nums text-ink-soft">
                        {d.usage_count}{d.usage_limit ? ` / ${d.usage_limit}` : ""}
                      </Td>
                      <Td className="text-xs text-ink-soft">
                        {d.min_order ? `min ₹${d.min_order} · ` : ""}
                        {d.starts_at ? new Date(d.starts_at).toLocaleDateString() : "any"} → {d.ends_at ? new Date(d.ends_at).toLocaleDateString() : "∞"}
                      </Td>
                      <Td><Badge tone={d.active === 1 ? "green" : "neutral"}>{d.active === 1 ? "active" : "inactive"}</Badge></Td>
                      <Td className="text-right">
                        <div className="flex justify-end gap-1">
                          <IconButton title="Edit" onClick={() => openEdit(d)}><Pencil aria-hidden /></IconButton>
                          <IconButton title="Delete" className="hover:border-red-300 hover:text-red-600" onClick={() => setToDelete(d)}><Trash2 aria-hidden /></IconButton>
                        </div>
                      </Td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </div>
          </>
        )}
      </Card>

      <Dialog
        open={modal}
        onClose={() => setModal(false)}
        title={editing ? "Edit discount" : "New discount"}
      >
        <div className="space-y-3">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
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
            <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Button variant="ghost" onClick={() => setModal(false)}>Cancel</Button>
              <Button onClick={save} loading={busy}>{editing ? "Save changes" : "Create"}</Button>
            </div>
      </Dialog>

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