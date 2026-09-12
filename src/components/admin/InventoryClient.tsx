"use client";

import { useEffect, useMemo, useState } from "react";
import {
  api, Badge, Button, Card, EmptyState, Field, IconButton, Input,
  PageHeader, Select, Spinner, Table, Td, Th, useToast,
} from "./ui";
import { cn } from "@/lib/cn";

type Inv = {
  product_id: string;
  product_name: string;
  product_slug: string;
  product_status: string;
  gender: string;
  variant_id: string;
  size: string;
  color: string | null;
  sku: string;
  stock: number;
  low_stock_threshold: number;
  variant_status: string;
  updated_at: string;
};

type Movement = { id: string; change: number; previous_stock: number; new_stock: number; reason: string; admin_email: string | null; created_at: string };

const stateBadge: Record<string, "red" | "amber" | "green" | "neutral"> = {
  out: "red", low: "amber", in: "green",
};

export function InventoryClient() {
  const { push } = useToast();
  const [rows, setRows] = useState<Inv[] | null>(null);
  const [q, setQ] = useState("");
  const [state, setState] = useState("all");
  const [category, setCategory] = useState("all");
  const [adjusting, setAdjusting] = useState<Inv | null>(null);
  const [movements, setMovements] = useState<Inv | null>(null);
  const [movementRows, setMovementRows] = useState<Movement[] | null>(null);
  const [error, setError] = useState("");

  async function load() {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (state !== "all") params.set("state", state);
    if (category !== "all") params.set("category", category);
    const data = await api<{ inventory: Inv[] }>(`/api/admin/inventory?${params}`);
    setRows(data.inventory);
  }

  useEffect(() => { load().catch((e) => setError((e as Error).message)); }, []);
  useEffect(() => {
    if (rows === null) return;
    const t = setTimeout(() => { load().catch((e) => setError((e as Error).message)); }, 300);
    return () => clearTimeout(t);
  }, [q, state, category]);

  const categories = useMemo(() => rows ? [...new Set(rows.map((r) => r.gender))].sort() : [], [rows]);

  async function openMovements(v: Inv) {
    const data = await api<{ movements: Movement[] }>("/api/admin/inventory", {
      method: "PATCH", body: JSON.stringify({ variantId: v.variant_id }),
    });
    setMovements(v);
    setMovementRows(data.movements);
  }

  if (error) return <p className="text-sm text-red-700">{error}</p>;
  if (!rows) return <div className="flex justify-center py-20"><Spinner /></div>;

  return (
    <div>
      <PageHeader title="Inventory" description={`${rows.length} variants. Every adjustment requires a reason and is audited.`} />

      <Card>
        <div className="flex flex-wrap items-end gap-2 border-b border-line p-3">
          <div className="min-w-44 flex-1">
            <Input placeholder="Search product, SKU, size…" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
          <Select value={state} onChange={(e) => setState(e.target.value)}>
            <option value="all">All states</option>
            <option value="in">In stock</option>
            <option value="low">Low stock</option>
            <option value="out">Out of stock</option>
          </Select>
          <Select value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="all">All genders</option>
            {categories.map((c) => <option key={c}>{c}</option>)}
          </Select>
        </div>

        {rows.length === 0 ? (
          <EmptyState title="No inventory rows" hint="Add variants on a product to stock them here." />
        ) : (
          <Table>
            <thead>
              <tr>
                <Th>Product</Th>
                <Th>Variant</Th>
                <Th>SKU</Th>
                <Th>Stock</Th>
                <Th>Low at</Th>
                <Th>State</Th>
                <Th className="text-right">Actions</Th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => {
                const stateKey = r.stock <= 0 ? "out" : r.stock <= r.low_stock_threshold ? "low" : "in";
                return (
                  <tr key={r.variant_id} className="hover:bg-stage/50">
                    <Td>
                      <span className="font-medium text-ink">{r.product_name}</span>
                      <span className="block text-xs text-faint">{r.gender} · {r.product_status}</span>
                    </Td>
                    <Td className="text-ink-soft">{r.size}{r.color ? ` / ${r.color}` : ""}</Td>
                    <Td className="font-mono text-xs text-ink-soft">{r.sku}</Td>
                    <Td className={cn("font-semibold tabular-nums", r.stock <= r.low_stock_threshold ? "text-sun" : "text-ink")}>{r.stock}</Td>
                    <Td className="tabular-nums text-ink-soft">{r.low_stock_threshold}</Td>
                    <Td><Badge tone={stateBadge[stateKey]}>{stateKey}</Badge></Td>
                    <Td className="text-right">
                      <div className="flex justify-end gap-1">
                        <IconButton title="Adjust stock" onClick={() => setAdjusting(r)}>⊕</IconButton>
                        <IconButton title="Movement history" onClick={() => openMovements(r)}>≣</IconButton>
                      </div>
                    </Td>
                  </tr>
                );
              })}
            </tbody>
          </Table>
        )}
      </Card>

      {adjusting && <AdjustDialog
        row={adjusting}
        onClose={() => setAdjusting(null)}
        onDone={async () => { await load(); setAdjusting(null); push("Stock adjusted"); }}
      />}

      {movements && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-night/50" onClick={() => setMovements(null)} />
          <div className="relative max-h-[80vh] w-full max-w-md overflow-auto rounded-lg border border-line bg-porcelain p-5">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="font-display text-lg text-ink">Movement history</h3>
              <IconButton onClick={() => setMovements(null)}>✕</IconButton>
            </div>
            <p className="mb-3 text-xs text-faint">{movements.product_name} · {movements.sku}</p>
            {!movementRows || movementRows.length === 0 ? (
              <EmptyState title="No movements yet" />
            ) : (
              <ul className="divide-y divide-line text-sm">
                {movementRows.map((m) => (
                  <li key={m.id} className="flex items-center justify-between py-2">
                    <div>
                      <span className={cn("font-bold", m.change < 0 ? "text-red-600" : "text-emerald-600")}>
                        {m.change > 0 ? `+${m.change}` : m.change}
                      </span>
                      <span className="ml-2 text-ink-soft">{m.reason}</span>
                      <span className="block text-xs text-faint">{m.admin_email ?? "system"} · {new Date(m.created_at).toLocaleString()}</span>
                    </div>
                    <span className="tabular-nums text-xs text-faint">{m.previous_stock} → {m.new_stock}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function AdjustDialog({ row, onClose, onDone }: { row: Inv; onClose: () => void; onDone: () => void }) {
  const { push } = useToast();
  const [change, setChange] = useState("");
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit() {
    const n = Number(change);
    if (!Number.isInteger(n) || n === 0) { push("Enter a non-zero whole number", "err"); return; }
    if (!reason.trim()) { push("A reason is required", "err"); return; }
    setBusy(true);
    try {
      await api("/api/admin/inventory", {
        method: "POST",
        body: JSON.stringify({ variantId: row.variant_id, change: n, reason: reason.trim() }),
      });
      onDone();
    } catch (e) {
      push((e as Error).message, "err");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-night/50" onClick={onClose} />
      <div className="relative w-full max-w-sm rounded-lg border border-line bg-porcelain p-5">
        <h3 className="font-display text-lg text-ink">Adjust stock</h3>
        <p className="mt-1 text-sm text-ink-soft">{row.product_name} · {row.size}{row.color ? ` / ${row.color}` : ""}</p>
        <p className="mt-1 text-xs text-faint">Current stock: <span className="font-semibold text-ink">{row.stock}</span></p>
        <div className="mt-4 space-y-3">
          <Field label="Change" hint="Positive adds stock, negative removes it.">
            <Input type="number" value={change} onChange={(e) => setChange(e.target.value)} placeholder="-2 or +5" autoFocus />
          </Field>
          <Field label="Reason" hint="e.g. stock received, damaged pair, order adjustment">
            <Input value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Reason — required" />
          </Field>
          <p className="text-xs text-faint">New stock will be: {Math.max(0, row.stock + (Number(change) || 0))}</p>
        </div>
        <div className="mt-5 flex justify-end gap-2">
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button onClick={submit} loading={busy}>Apply</Button>
        </div>
      </div>
    </div>
  );
}