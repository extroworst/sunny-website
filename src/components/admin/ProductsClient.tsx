"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  api, Badge, Button, Card, ConfirmDialog, EmptyState, IconButton,
  Input, PageHeader, Select, Spinner, Table, Td, Th, useToast,
} from "./ui";
import { cn } from "@/lib/cn";

type Row = {
  id: string;
  storefront_id: number;
  name: string;
  slug: string;
  type: string;
  gender: string;
  price: number;
  mrp: number | null;
  status: "draft" | "active" | "archived";
  featured: number;
  is_new: number;
  bestseller: number;
  variant_count: number;
  total_stock: number;
  low_stock_count: number;
  primary_image: string | null;
  created_at: string;
  updated_at: string;
};

type ConfirmState = {
  action: string;
  id: string | null;
  title: string;
  message: string;
  run?: () => Promise<void>;
};

const inr = (n: number) => `₹${(n ?? 0).toLocaleString("en-IN")}`;

const statusBadge: Record<string, { tone: "neutral" | "green" | "red"; label: string }> = {
  draft: { tone: "neutral", label: "Draft" },
  active: { tone: "green", label: "Active" },
  archived: { tone: "red", label: "Archived" },
};

export function ProductsClient() {
  const { push } = useToast();
  const [rows, setRows] = useState<Row[] | null>(null);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("all");
  const [category, setCategory] = useState("all");
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [confirm, setConfirm] = useState<ConfirmState | null>(null);
  const [error, setError] = useState("");

  async function load() {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (status !== "all") params.set("status", status);
    if (category !== "all") params.set("category", category);
    const data = await api<{ products: Row[] }>(`/api/admin/products?${params}`);
    setRows(data.products);
  }

  useEffect(() => { load().catch((e) => setError((e as Error).message)); }, []);
  useEffect(() => {
    if (rows === null) return;
    const t = setTimeout(() => { load().catch((e) => setError((e as Error).message)); }, 300);
    return () => clearTimeout(t);
  }, [q, status, category]);

  const categories = useMemo(() => {
    if (!rows) return [];
    return [...new Set(rows.map((r) => r.type))].sort();
  }, [rows]);

  const allSelected = rows ? rows.length > 0 && rows.every((r) => selected.has(r.id)) : false;

  function toggle(id: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  }

  function askBulk(action: string, ids: string[]) {
    const labels: Record<string, string> = {
      archive: "Archive selected products? They can be restored later.",
      activate: "Activate selected products? They become visible in the storefront.",
      feature: "Feature the selected products on the storefront?",
      unfeature: "Remove the selected products from featured?",
      "mark-new": 'Mark the selected products as "New"?',
      "mark-best": "Mark the selected products as bestsellers?",
    };
    setConfirm({
      action,
      id: null,
      title: labels[action] ?? `Run "${action}"?`,
      message: "This change is immediate and will be recorded in the audit log.",
      run: async () => {
        await api("/api/admin/products/bulk", { method: "POST", body: JSON.stringify({ ids, action }) });
        push(`Done — ${ids.length} updated`);
        setSelected(new Set());
        await load();
      },
    });
  }

  function askSingle(id: string, action: string) {
    const labels: Record<string, string> = {
      active: "Visible in the storefront immediately.",
      archived: "Hidden from the storefront; can be restored later.",
    };
    setConfirm({
      action,
      id,
      title: `${action === "active" ? "Publish" : "Archive"} "${rows?.find((r) => r.id === id)?.name ?? "product"}"?`,
      message: labels[action],
      run: async () => {
        await api(`/api/admin/products/${id}/status`, { method: "POST", body: JSON.stringify({ status: action }) });
        push("Product updated");
        await load();
      },
    });
  }

  function askDelete(id: string) {
    setConfirm({
      action: "delete-draft",
      id,
      title: "Permanently delete this draft?",
      message: "Only draft products with no inventory or order history can be deleted. This cannot be undone.",
    });
  }

  async function executeConfirm(c: ConfirmState) {
    try {
      if (c.action === "delete-draft" && c.id) {
        await api(`/api/admin/products/${c.id}`, { method: "DELETE" });
        push("Draft deleted");
      } else {
        await c.run?.();
      }
      setConfirm(null);
    } catch (e) {
      push((e as Error).message, "err");
    }
  }

  if (error) return <p className="text-sm text-red-700">{error}</p>;
  if (!rows) return <div className="flex justify-center py-20"><Spinner /></div>;

  return (
    <div>
      <PageHeader
        title="Products"
        description={`${rows.length} admin products shown. Variations are managed per product.`}
        actions={
          <Link href="/admin/products/new">
            <Button>+ New product</Button>
          </Link>
        }
      />

      <Card>
        <div className="flex flex-wrap items-end gap-2 border-b border-line p-3">
          <div className="min-w-44 flex-1">
            <Input placeholder="Search name, slug, type…" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
          <Select value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="all">All statuses</option>
            <option value="draft">Draft</option>
            <option value="active">Active</option>
            <option value="archived">Archived</option>
          </Select>
          <Select value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="all">All categories</option>
            {categories.map((c) => <option key={c} value={c}>{c}</option>)}
          </Select>
          {selected.size > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs text-faint">{selected.size} selected</span>
              <Select
                value=""
                onChange={(e) => { if (e.target.value) askBulk(e.target.value, [...selected]); }}
                className="w-44"
              >
                <option value="">Bulk action…</option>
                <option value="archive">Archive</option>
                <option value="activate">Activate</option>
                <option value="feature">Feature</option>
                <option value="unfeature">Unfeature</option>
                <option value="mark-new">Mark new</option>
                <option value="mark-best">Mark bestseller</option>
              </Select>
            </div>
          )}
        </div>

        {rows.length === 0 ? (
          <EmptyState title="No products match" hint="Adjust the search or filters." />
        ) : (
          <Table>
            <thead>
              <tr>
                <Th><input type="checkbox" className="size-4 accent-[#ef1626]" checked={allSelected} onChange={() => setSelected(allSelected ? new Set() : new Set(rows.map((r) => r.id)))} /></Th>
                <Th>Product</Th>
                <Th>Status</Th>
                <Th>Category</Th>
                <Th>Price</Th>
                <Th>Variant · Stock</Th>
                <Th className="text-right">Actions</Th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => {
                const ready = Boolean(r.name && r.type && r.price > 0 && r.variant_count > 0 && r.primary_image);
                return (
                  <tr key={r.id} className="hover:bg-stage/50">
                    <Td><input type="checkbox" className="size-4 accent-[#ef1626]" checked={selected.has(r.id)} onChange={() => toggle(r.id)} /></Td>
                    <Td>
                      <div className="flex items-center gap-3">
                        {r.primary_image
                          ? <img src={r.primary_image} alt="" className="size-11 rounded-md border border-line object-cover" loading="lazy" />
                          : <div className="flex size-11 items-center justify-center rounded-md border border-dashed border-line-strong text-faint">—</div>}
                        <div className="min-w-0">
                          <Link href={`/admin/products/${r.id}`} className="block truncate font-semibold text-ink hover:underline">{r.name}</Link>
                          <p className="truncate text-xs text-faint">/{r.slug}</p>
                          <div className="mt-1 flex flex-wrap gap-1">
                            {r.featured === 1 && <Badge tone="sun">Featured</Badge>}
                            {r.is_new === 1 && <Badge tone="blue">New</Badge>}
                            {r.bestseller === 1 && <Badge tone="amber">Best</Badge>}
                            {!ready && <Badge tone="amber">Incomplete</Badge>}
                          </div>
                        </div>
                      </div>
                    </Td>
                    <Td><Badge tone={statusBadge[r.status].tone}>{statusBadge[r.status].label}</Badge></Td>
                    <Td className="text-ink-soft">{r.type}<br /><span className="text-xs text-faint">{r.gender}</span></Td>
                    <Td className="font-semibold tabular-nums">
                      {inr(r.price)}
                      {r.mrp && r.mrp > r.price ? <span className="text-xs font-normal text-faint line-through"> {inr(r.mrp)}</span> : null}
                    </Td>
                    <Td>
                      <span className="tabular-nums">{r.variant_count}</span> variant{r.variant_count === 1 ? "" : "s"}
                      <br />
                      <span className={cn("text-xs tabular-nums", r.low_stock_count > 0 ? "font-semibold text-sun" : "text-faint")}>
                        {r.total_stock} in stock{r.low_stock_count > 0 ? ` · ${r.low_stock_count} low` : ""}
                      </span>
                    </Td>
                    <Td className="text-right">
                      <div className="flex justify-end gap-1">
                        <Link href={`/admin/products/${r.id}`}><IconButton title="Edit">✎</IconButton></Link>
                        {r.status === "draft" && <IconButton title="Publish" onClick={() => askSingle(r.id, "active")}>▲</IconButton>}
                        {r.status === "active" && <IconButton title="Archive" onClick={() => askSingle(r.id, "archived")}>▽</IconButton>}
                        {r.status === "archived" && <IconButton title="Restore" onClick={() => askSingle(r.id, "active")}>↺</IconButton>}
                        {r.status === "draft" && (
                          <IconButton title="Delete draft" onClick={() => askDelete(r.id)} className="hover:border-red-300 hover:text-red-600">✕</IconButton>
                        )}
                      </div>
                    </Td>
                  </tr>
                );
              })}
            </tbody>
          </Table>
        )}
      </Card>

      {confirm && (
        <ConfirmDialog
          open
          title={confirm.title}
          message={confirm.message}
          danger={confirm.action === "delete-draft"}
          confirmLabel={confirm.action === "delete-draft" ? "Delete" : "Confirm"}
          onConfirm={() => executeConfirm(confirm)}
          onClose={() => setConfirm(null)}
        />
      )}
    </div>
  );
}