"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  Archive,
  ArchiveRestore,
  ArrowUpDown,
  Pencil,
  Plus,
  Rocket,
  Search,
  SlidersHorizontal,
  Trash2,
  X,
} from "lucide-react";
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

type StockFilter = "all" | "in" | "low" | "out";
type SortKey = "updated" | "name" | "price-asc" | "price-desc" | "stock-asc" | "stock-desc";

const inr = (n: number) => `₹${(n ?? 0).toLocaleString("en-IN")}`;

const statusBadge: Record<string, { tone: "neutral" | "green" | "red"; label: string }> = {
  draft: { tone: "neutral", label: "Draft" },
  active: { tone: "green", label: "Active" },
  archived: { tone: "red", label: "Archived" },
};

function stockState(r: Row): "in" | "low" | "out" {
  if (r.total_stock <= 0) return "out";
  if (r.low_stock_count > 0) return "low";
  return "in";
}

function initialParam(key: string): string | null {
  if (typeof window === "undefined") return null;
  return new URLSearchParams(window.location.search).get(key);
}

export function ProductsClient() {
  const { push } = useToast();
  const [rows, setRows] = useState<Row[] | null>(null);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState(() => initialParam("status") ?? "all");
  const [category, setCategory] = useState("all");
  const [gender, setGender] = useState("all");
  const [stock, setStock] = useState<StockFilter>("all");
  const [sort, setSort] = useState<SortKey>("updated");
  const [filtersOpen, setFiltersOpen] = useState(false);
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

  const genders = useMemo(() => {
    if (!rows) return [];
    return [...new Set(rows.map((r) => r.gender).filter(Boolean))].sort();
  }, [rows]);

  const visible = useMemo(() => {
    if (!rows) return [];
    let list = [...rows];
    if (gender !== "all") list = list.filter((r) => r.gender === gender);
    if (stock !== "all") list = list.filter((r) => stockState(r) === stock);
    switch (sort) {
      case "name": list.sort((a, b) => a.name.localeCompare(b.name)); break;
      case "price-asc": list.sort((a, b) => a.price - b.price); break;
      case "price-desc": list.sort((a, b) => b.price - a.price); break;
      case "stock-asc": list.sort((a, b) => a.total_stock - b.total_stock); break;
      case "stock-desc": list.sort((a, b) => b.total_stock - a.total_stock); break;
      default: list.sort((a, b) => b.updated_at.localeCompare(a.updated_at)); break;
    }
    return list;
  }, [rows, gender, stock, sort]);

  const filtersActive = status !== "all" || category !== "all" || gender !== "all" || stock !== "all" || q.trim() !== "";

  function clearFilters() {
    setQ("");
    setStatus("all");
    setCategory("all");
    setGender("all");
    setStock("all");
  }

  const allSelected = visible.length > 0 && visible.every((r) => selected.has(r.id));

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

  const card = (r: Row) => {
    const ready = Boolean(r.name && r.type && r.price > 0 && r.variant_count > 0 && r.primary_image);
    const st = stockState(r);
    return (
      <li key={r.id} className="flex gap-3 border-b border-line p-3 last:border-b-0">
        <label className="flex min-h-11 min-w-11 shrink-0 cursor-pointer items-start justify-center pt-1">
          <input
            type="checkbox"
            aria-label={`Select ${r.name}`}
            className="size-5 accent-[#ef1626]"
            checked={selected.has(r.id)}
            onChange={() => toggle(r.id)}
          />
        </label>
        {r.primary_image
          ? <img src={r.primary_image} alt="" className="size-14 shrink-0 rounded-md border border-line object-cover" loading="lazy" />
          : <div className="flex size-14 shrink-0 items-center justify-center rounded-md border border-dashed border-line-strong text-xs text-faint">No img</div>}
        <div className="min-w-0 flex-1">
          <Link href={`/admin/products/${r.id}`} className="block truncate text-sm font-semibold text-ink hover:underline">{r.name}</Link>
          <p className="truncate font-mono text-[11px] text-faint">/{r.slug}</p>
          <p className="mt-0.5 text-xs tabular-nums text-ink-soft">
            {inr(r.price)} · {r.variant_count} variant{r.variant_count === 1 ? "" : "s"} · {r.total_stock} in stock
          </p>
          <div className="mt-1.5 flex flex-wrap items-center gap-1">
            <Badge tone={statusBadge[r.status].tone}>{statusBadge[r.status].label}</Badge>
            <Badge tone={st === "out" ? "red" : st === "low" ? "amber" : "green"}>
              {st === "out" ? "OUT OF STOCK" : st === "low" ? `LOW · ${r.total_stock}` : "IN STOCK"}
            </Badge>
            {!ready && <Badge tone="amber">Incomplete</Badge>}
          </div>
          <div className="mt-2 flex flex-wrap gap-1">
            <Link href={`/admin/products/${r.id}`} aria-label={`Edit ${r.name}`}>
              <IconButton title="Edit"><Pencil aria-hidden /></IconButton>
            </Link>
            {r.status === "draft" && <IconButton title="Publish" onClick={() => askSingle(r.id, "active")}><Rocket aria-hidden /></IconButton>}
            {r.status === "active" && <IconButton title="Archive" onClick={() => askSingle(r.id, "archived")}><Archive aria-hidden /></IconButton>}
            {r.status === "archived" && <IconButton title="Restore" onClick={() => askSingle(r.id, "active")}><ArchiveRestore aria-hidden /></IconButton>}
            {r.status === "draft" && (
              <IconButton title="Delete draft" onClick={() => askDelete(r.id)} className="hover:border-red-300 hover:text-red-600"><Trash2 aria-hidden /></IconButton>
            )}
          </div>
        </div>
      </li>
    );
  };

  return (
    <div>
      <PageHeader
        title="Products"
        description="Variations are managed per product."
        actions={
          <Link href="/admin/products/new">
            <Button><Plus className="size-4" aria-hidden /> Add Product</Button>
          </Link>
        }
      />

      <Card>
        <div className="border-b border-line p-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-faint" aria-hidden />
            <Input
              placeholder="Search name, slug, category…"
              aria-label="Search products"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              className="pl-9"
            />
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => setFiltersOpen((v) => !v)} aria-expanded={filtersOpen}>
              <SlidersHorizontal className="size-4" aria-hidden /> Filters{filtersActive ? " •" : ""}
            </Button>
            <div className="flex items-center gap-1 text-xs text-ink-soft">
              <ArrowUpDown className="size-3.5 text-faint" aria-hidden />
              <Select value={sort} onChange={(e) => setSort(e.target.value as SortKey)} aria-label="Sort products" className="min-h-9 w-auto py-1 text-xs">
                <option value="updated">Recently updated</option>
                <option value="name">Name A–Z</option>
                <option value="price-asc">Price low → high</option>
                <option value="price-desc">Price high → low</option>
                <option value="stock-asc">Stock low → high</option>
                <option value="stock-desc">Stock high → low</option>
              </Select>
            </div>
            <span className="ml-auto text-xs tabular-nums text-faint" role="status">
              {visible.length} of {rows.length} shown
            </span>
          </div>

          {filtersOpen && (
            <div className="mt-3 grid grid-cols-1 gap-2 rounded-md border border-line bg-fog p-3 sm:grid-cols-2 lg:grid-cols-4">
              <Select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter by status">
                <option value="all">All statuses</option>
                <option value="draft">Draft</option>
                <option value="active">Active</option>
                <option value="archived">Archived</option>
              </Select>
              <Select value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Filter by category">
                <option value="all">All categories</option>
                {categories.map((c) => <option key={c} value={c}>{c}</option>)}
              </Select>
              <Select value={gender} onChange={(e) => setGender(e.target.value)} aria-label="Filter by gender">
                <option value="all">All genders</option>
                {genders.map((g) => <option key={g} value={g}>{g}</option>)}
              </Select>
              <Select value={stock} onChange={(e) => setStock(e.target.value as StockFilter)} aria-label="Filter by stock">
                <option value="all">All stock levels</option>
                <option value="in">In stock</option>
                <option value="low">Low stock</option>
                <option value="out">Out of stock</option>
              </Select>
              <div className="sm:col-span-2 lg:col-span-4">
                <Button variant="ghost" size="sm" onClick={clearFilters} disabled={!filtersActive}>
                  <X className="size-4" aria-hidden /> Clear filters
                </Button>
              </div>
            </div>
          )}

          {selected.size > 0 && (
            <div className="mt-3 flex flex-wrap items-center gap-2 rounded-md border border-line bg-fog p-2">
              <span className="text-xs font-semibold text-ink">{selected.size} selected</span>
              <Select
                value=""
                onChange={(e) => { if (e.target.value) askBulk(e.target.value, [...selected]); e.target.value = ""; }}
                className="min-h-9 w-44 py-1 text-xs"
                aria-label="Bulk action"
              >
                <option value="">Bulk action…</option>
                <option value="archive">Archive</option>
                <option value="activate">Activate</option>
                <option value="feature">Feature</option>
                <option value="unfeature">Unfeature</option>
                <option value="mark-new">Mark new</option>
                <option value="mark-best">Mark bestseller</option>
              </Select>
              <Button variant="ghost" size="sm" onClick={() => setSelected(new Set())}>Clear selection</Button>
            </div>
          )}
        </div>

        {visible.length === 0 ? (
          <EmptyState title="No products match" hint={filtersActive ? "Adjust the search or clear the filters." : "Add your first product to get started."} />
        ) : (
          <>
            <ul className="divide-y divide-line md:hidden">{visible.map(card)}</ul>
            <div className="hidden md:block">
              <Table>
                <thead>
                  <tr>
                    <Th><label className="flex min-h-11 min-w-11 cursor-pointer items-center justify-center"><input type="checkbox" aria-label="Select all" className="size-5 accent-[#ef1626]" checked={allSelected} onChange={() => setSelected(allSelected ? new Set() : new Set(visible.map((r) => r.id)))} /></label></Th>
                    <Th>Product</Th>
                    <Th>Status</Th>
                    <Th>Category</Th>
                    <Th>Price</Th>
                    <Th>Variant · Stock</Th>
                    <Th className="text-right">Actions</Th>
                  </tr>
                </thead>
                <tbody>
                  {visible.map((r) => {
                    const ready = Boolean(r.name && r.type && r.price > 0 && r.variant_count > 0 && r.primary_image);
                    const st = stockState(r);
                    return (
                      <tr key={r.id} className="hover:bg-stage/50">
                        <Td><label className="flex min-h-11 min-w-11 cursor-pointer items-center justify-center"><input type="checkbox" aria-label={`Select ${r.name}`} className="size-5 accent-[#ef1626]" checked={selected.has(r.id)} onChange={() => toggle(r.id)} /></label></Td>
                        <Td>
                          <div className="flex items-center gap-3">
                            {r.primary_image
                              ? <img src={r.primary_image} alt="" className="size-11 shrink-0 rounded-md border border-line object-cover" loading="lazy" />
                              : <div className="flex size-11 shrink-0 items-center justify-center rounded-md border border-dashed border-line-strong text-xs text-faint">No img</div>}
                            <div className="min-w-0">
                              <Link href={`/admin/products/${r.id}`} className="block truncate font-semibold text-ink hover:underline">{r.name}</Link>
                              <p className="truncate font-mono text-xs text-faint">/{r.slug}</p>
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
                          <span className={cn("text-xs tabular-nums", st !== "in" ? "font-semibold text-sun" : "text-faint")}>
                            {r.total_stock} in stock{r.low_stock_count > 0 ? ` · ${r.low_stock_count} low` : ""}
                          </span>
                        </Td>
                        <Td className="text-right">
                          <div className="flex justify-end gap-1">
                            <Link href={`/admin/products/${r.id}`} aria-label={`Edit ${r.name}`}><IconButton title="Edit"><Pencil aria-hidden /></IconButton></Link>
                            {r.status === "draft" && <IconButton title="Publish" onClick={() => askSingle(r.id, "active")}><Rocket aria-hidden /></IconButton>}
                            {r.status === "active" && <IconButton title="Archive" onClick={() => askSingle(r.id, "archived")}><Archive aria-hidden /></IconButton>}
                            {r.status === "archived" && <IconButton title="Restore" onClick={() => askSingle(r.id, "active")}><ArchiveRestore aria-hidden /></IconButton>}
                            {r.status === "draft" && (
                              <IconButton title="Delete draft" onClick={() => askDelete(r.id)} className="hover:border-red-300 hover:text-red-600"><Trash2 aria-hidden /></IconButton>
                            )}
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
