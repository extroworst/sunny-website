"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { History, Pencil } from "lucide-react";
import {
  api, Badge, Button, Card, Dialog, EmptyState, Field, IconButton, Input,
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

type StockState = "out" | "low" | "in";

const STATE_LABEL: Record<StockState, string> = {
  out: "OUT OF STOCK",
  low: "LOW STOCK",
  in: "IN STOCK",
};

const stateBadge: Record<StockState, "red" | "amber" | "green"> = {
  out: "red", low: "amber", in: "green",
};

function initialParam(key: string): string | null {
  if (typeof window === "undefined") return null;
  return new URLSearchParams(window.location.search).get(key);
}

function stockStateOf(r: { stock: number; low_stock_threshold: number }): StockState {
  if (r.stock <= 0) return "out";
  if (r.stock <= r.low_stock_threshold) return "low";
  return "in";
}

export function InventoryClient() {
  const { push } = useToast();
  const [rows, setRows] = useState<Inv[] | null>(null);
  const [q, setQ] = useState("");
  const [state, setState] = useState(() => initialParam("state") ?? "all");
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

  const counts = useMemo(() => {
    const c: Record<StockState, number> = { out: 0, low: 0, in: 0 };
    for (const r of rows ?? []) c[stockStateOf(r)] += 1;
    return c;
  }, [rows]);

  async function openMovements(v: Inv) {
    try {
      const data = await api<{ movements: Movement[] }>("/api/admin/inventory", {
        method: "PATCH", body: JSON.stringify({ variantId: v.variant_id }),
      });
      setMovements(v);
      setMovementRows(data.movements);
    } catch (e) {
      push((e as Error).message, "err");
    }
  }

  if (error) return <p className="text-sm text-red-700">{error}</p>;
  if (!rows) return <div className="flex justify-center py-20"><Spinner /></div>;

  const filtersActive = q.trim() !== "" || state !== "all" || category !== "all";

  const card = (r: Inv) => {
    const st = stockStateOf(r);
    return (
      <li key={r.variant_id} className="border-b border-line p-3 last:border-b-0">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <Link href={`/admin/products/${r.product_id}`} className="block truncate text-sm font-semibold text-ink hover:underline">
              {r.product_name}
            </Link>
            <p className="text-xs text-ink-soft">UK {r.size}{r.color ? ` / ${r.color}` : ""}</p>
            <p className="truncate font-mono text-[11px] text-faint">{r.sku}</p>
          </div>
          <Badge tone={stateBadge[st]} className="shrink-0">{STATE_LABEL[st]}</Badge>
        </div>
        <div className="mt-2 flex items-center justify-between gap-2">
          <p className="text-xs tabular-nums text-ink-soft">
            Stock <span className={cn("font-bold", st !== "in" ? "text-sun" : "text-ink")}>{r.stock}</span>
            <span className="text-faint"> · low at {r.low_stock_threshold}</span>
          </p>
          <div className="flex gap-1">
            <IconButton title="Adjust stock" aria-label={`Adjust stock for ${r.sku}`} onClick={() => setAdjusting(r)}><Pencil aria-hidden /></IconButton>
            <IconButton title="Movement history" aria-label={`Movement history for ${r.sku}`} onClick={() => openMovements(r)}><History aria-hidden /></IconButton>
          </div>
        </div>
      </li>
    );
  };

  return (
    <div>
      <PageHeader title="Inventory" description="Stock is variant-based. Every adjustment requires a reason and is audited." />

      <div className="mb-4 grid grid-cols-3 gap-3">
        {(Object.keys(STATE_LABEL) as StockState[]).map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setState(state === s ? "all" : s)}
            aria-pressed={state === s}
            className={cn(
              "cursor-pointer rounded-lg border bg-porcelain p-3 text-left transition-colors",
              state === s ? "border-ink" : "border-line hover:border-ink",
            )}
          >
            <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-faint sm:text-[11px]">{STATE_LABEL[s]}</p>
            <p className="mt-1 text-xl font-bold tabular-nums text-ink sm:text-2xl">{counts[s]}</p>
          </button>
        ))}
      </div>

      <Card>
        <div className="border-b border-line p-3">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
            <div className="min-w-0 flex-1">
              <Input placeholder="Search product, SKU, size…" aria-label="Search inventory" value={q} onChange={(e) => setQ(e.target.value)} />
            </div>
            <div className="grid grid-cols-2 gap-2 sm:flex">
              <Select value={state} onChange={(e) => setState(e.target.value)} aria-label="Filter by stock state">
                <option value="all">All states</option>
                <option value="in">In stock</option>
                <option value="low">Low stock</option>
                <option value="out">Out of stock</option>
              </Select>
              <Select value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Filter by gender">
                <option value="all">All genders</option>
                {categories.map((c) => <option key={c}>{c}</option>)}
              </Select>
            </div>
          </div>
          <div className="mt-2 flex items-center justify-between gap-2">
            <span className="text-xs tabular-nums text-faint" role="status">{rows.length} variants shown</span>
            {filtersActive && (
              <Button variant="ghost" size="sm" onClick={() => { setQ(""); setState("all"); setCategory("all"); }}>
                Clear filters
              </Button>
            )}
          </div>
        </div>

        {rows.length === 0 ? (
          <EmptyState title="No inventory rows" hint="Add variants on a product to stock them here." />
        ) : (
          <>
            <ul className="divide-y divide-line md:hidden">{rows.map(card)}</ul>
            <div className="hidden md:block">
              <Table>
                <thead>
                  <tr>
                    <Th>Product</Th>
                    <Th>Size / Color</Th>
                    <Th>SKU</Th>
                    <Th>Stock</Th>
                    <Th>Low at</Th>
                    <Th>Status</Th>
                    <Th className="text-right">Actions</Th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => {
                    const st = stockStateOf(r);
                    return (
                      <tr key={r.variant_id} className="hover:bg-stage/50">
                        <Td>
                          <Link href={`/admin/products/${r.product_id}`} className="font-medium text-ink hover:underline">{r.product_name}</Link>
                          <span className="block text-xs text-faint">{r.gender} · {r.product_status}</span>
                        </Td>
                        <Td className="text-ink-soft">UK {r.size}{r.color ? ` / ${r.color}` : ""}</Td>
                        <Td className="font-mono text-xs text-ink-soft">{r.sku}</Td>
                        <Td className={cn("font-semibold tabular-nums", st !== "in" ? "text-sun" : "text-ink")}>{r.stock}</Td>
                        <Td className="tabular-nums text-ink-soft">{r.low_stock_threshold}</Td>
                        <Td><Badge tone={stateBadge[st]}>{STATE_LABEL[st]}</Badge></Td>
                        <Td className="text-right">
                          <div className="flex justify-end gap-1">
                            <IconButton title="Adjust stock" onClick={() => setAdjusting(r)}><Pencil aria-hidden /></IconButton>
                            <IconButton title="Movement history" onClick={() => openMovements(r)}><History aria-hidden /></IconButton>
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

      <Dialog
        open={Boolean(adjusting)}
        onClose={() => setAdjusting(null)}
        title="Adjust stock"
        subtitle={adjusting ? `${adjusting.product_name} · UK ${adjusting.size}${adjusting.color ? ` / ${adjusting.color}` : ""} — current stock ${adjusting.stock}` : undefined}
      >
        {adjusting && <AdjustForm
          row={adjusting}
          onClose={() => setAdjusting(null)}
          onDone={async () => { await load(); setAdjusting(null); push("Stock adjusted"); }}
        />}
      </Dialog>

      <Dialog
        open={Boolean(movements)}
        onClose={() => setMovements(null)}
        title="Movement history"
        subtitle={movements ? `${movements.product_name} · ${movements.sku}` : undefined}
      >
        {!movementRows || movementRows.length === 0 ? (
          <EmptyState title="No movements yet" />
        ) : (
          <ul className="divide-y divide-line text-sm">
            {movementRows.map((m) => (
              <li key={m.id} className="flex items-center justify-between gap-2 py-2">
                <div className="min-w-0">
                  <span className={cn("font-bold tabular-nums", m.change < 0 ? "text-red-600" : "text-emerald-600")}>
                    {m.change > 0 ? `+${m.change}` : m.change}
                  </span>
                  <span className="ml-2 break-words text-ink-soft">{m.reason}</span>
                  <span className="block text-xs text-faint">{m.admin_email ?? "system"} · {new Date(m.created_at).toLocaleString()}</span>
                </div>
                <span className="shrink-0 tabular-nums text-xs text-faint">{m.previous_stock} → {m.new_stock}</span>
              </li>
            ))}
          </ul>
        )}
      </Dialog>
    </div>
  );
}

function AdjustForm({ row, onClose, onDone }: { row: Inv; onClose: () => void; onDone: () => void }) {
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
    <div>
      <div className="space-y-3">
        <Field label="Change" hint="Positive adds stock, negative removes it.">
          <Input type="number" value={change} onChange={(e) => setChange(e.target.value)} placeholder="-2 or +5" autoFocus />
        </Field>
        <Field label="Reason" hint="e.g. stock received, damaged pair, order adjustment">
          <Input value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Reason — required" />
        </Field>
        <p className="text-xs tabular-nums text-faint">New stock will be: {Math.max(0, row.stock + (Number(change) || 0))}</p>
      </div>
      <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button variant="ghost" onClick={onClose}>Cancel</Button>
        <Button onClick={submit} loading={busy}>Apply</Button>
      </div>
    </div>
  );
}
