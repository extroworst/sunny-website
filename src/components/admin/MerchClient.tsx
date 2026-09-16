"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  api,
  Badge,
  Button,
  Card,
  EmptyState,
  Input,
  PageHeader,
  Spinner,
  Table,
  Td,
  Th,
  Toggle,
  useToast,
} from "./ui";

type Row = {
  id: string;
  name: string;
  slug: string;
  gender: string;
  type: string;
  status: string;
  is_new: number;
  bestseller: number;
  featured: number;
  priority: number;
  primary_image: string | null;
  total_stock: number;
  updated_at: string;
};

type Mode = "new" | "bestsellers" | "priority";

const COPY: Record<Mode, { title: string; description: string }> = {
  new: {
    title: "New Arrivals",
    description: "Flag products as new so they appear in the homepage New section and shop filters.",
  },
  bestsellers: {
    title: "Bestsellers",
    description: "Flag real bestsellers only — this drives the homepage Bestsellers rail.",
  },
  priority: {
    title: "Priority",
    description: "Higher priority sorts first on the storefront, then New, then Bestsellers.",
  },
};

export function MerchClient({ mode }: { mode: Mode }) {
  const { push } = useToast();
  const [rows, setRows] = useState<Row[] | null>(null);
  const [q, setQ] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const meta = COPY[mode];

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await api<{ products: Row[] }>("/api/admin/products");
        if (!cancelled) setRows(data.products);
      } catch (e) {
        if (!cancelled) setError((e as Error).message);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const load = useCallback(async () => {
    const data = await api<{ products: Row[] }>("/api/admin/products");
    setRows(data.products);
  }, []);

  const filtered = useMemo(() => {
    if (!rows) return [];
    const needle = q.trim().toLowerCase();
    let list = [...rows];
    if (needle) {
      list = list.filter(
        (r) =>
          r.name.toLowerCase().includes(needle) ||
          r.slug.toLowerCase().includes(needle) ||
          r.gender.toLowerCase().includes(needle) ||
          r.type.toLowerCase().includes(needle),
      );
    } else if (mode === "new") {
      list = list.filter((r) => r.is_new === 1);
    } else if (mode === "bestsellers") {
      list = list.filter((r) => r.bestseller === 1);
    }
    if (mode === "priority") {
      list.sort((a, b) => (b.priority ?? 0) - (a.priority ?? 0) || a.name.localeCompare(b.name));
    }
    return list;
  }, [rows, q, mode]);

  async function patch(id: string, body: Record<string, unknown>) {
    setBusy(id);
    try {
      await api(`/api/admin/products/${id}/merch`, {
        method: "PATCH",
        body: JSON.stringify(body),
      });
      push("Merchandising updated");
      await load();
    } catch (e) {
      push((e as Error).message || "Update failed", "err");
    } finally {
      setBusy(null);
    }
  }

  if (error) return <p className="text-sm text-red-700">{error}</p>;
  if (!rows) {
    return (
      <div className="flex justify-center py-20">
        <Spinner />
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title={meta.title}
        description={meta.description}
        actions={
          <Link href="/admin/products">
            <Button variant="outline">All products</Button>
          </Link>
        }
      />

      <Card>
        <div className="flex flex-col gap-2 border-b border-line p-3 sm:flex-row sm:items-center">
          <Input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search all products to add…"
            aria-label="Search products"
          />
          <Badge tone="neutral" className="shrink-0 self-start sm:self-auto">{filtered.length} shown</Badge>
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            title="Nothing here yet"
            hint={
              q
                ? "No products match that search."
                : "Search above to find products, then toggle New / Bestseller / Featured or set priority."
            }
          />
        ) : (
          <>
            <ul className="divide-y divide-line md:hidden">
              {filtered.map((r) => (
                <li key={r.id} className="flex gap-3 p-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={r.primary_image || "/products/placeholder.svg"}
                    alt=""
                    className="size-12 shrink-0 rounded bg-stage object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <Link
                      href={`/admin/products/${r.id}`}
                      className="block truncate text-sm font-semibold text-ink hover:underline"
                    >
                      {r.name}
                    </Link>
                    <p className="truncate text-[11px] text-faint">{r.gender} · {r.type} · {r.status}</p>
                    <div className="mt-2 grid grid-cols-3 gap-2">
                      <label className="flex min-h-11 cursor-pointer flex-col items-start justify-center gap-1 text-[11px] font-semibold text-ink-soft">
                        New
                        <Toggle
                          checked={r.is_new === 1}
                          onChange={(v) => patch(r.id, { isNew: v })}
                          label={<span className="sr-only">New arrival</span>}
                        />
                      </label>
                      <label className="flex min-h-11 cursor-pointer flex-col items-start justify-center gap-1 text-[11px] font-semibold text-ink-soft">
                        Best
                        <Toggle
                          checked={r.bestseller === 1}
                          onChange={(v) => patch(r.id, { bestseller: v })}
                          label={<span className="sr-only">Bestseller</span>}
                        />
                      </label>
                      <label className="flex min-h-11 cursor-pointer flex-col items-start justify-center gap-1 text-[11px] font-semibold text-ink-soft">
                        Featured
                        <Toggle
                          checked={r.featured === 1}
                          onChange={(v) => patch(r.id, { featured: v })}
                          label={<span className="sr-only">Featured</span>}
                        />
                      </label>
                    </div>
                    <div className="mt-2 flex items-center gap-2">
                      <span className="text-[11px] font-semibold text-ink-soft">Priority</span>
                      <Input
                        type="number"
                        min={0}
                        className="w-24"
                        defaultValue={r.priority ?? 0}
                        key={`${r.id}-${r.priority}`}
                        disabled={busy === r.id}
                        onBlur={(e) => {
                          const next = Math.max(0, Math.floor(Number(e.target.value) || 0));
                          if (next !== (r.priority ?? 0)) patch(r.id, { priority: next });
                        }}
                        aria-label={`Priority for ${r.name}`}
                      />
                    </div>
                  </div>
                </li>
              ))}
            </ul>
            <div className="hidden md:block">
              <Table minWidth="720px">
            <thead>
              <tr>
                <Th>Product</Th>
                <Th>Category</Th>
                <Th>Status</Th>
                <Th>New</Th>
                <Th>Best</Th>
                <Th>Featured</Th>
                <Th>Priority</Th>
                <Th />
              </tr>
            </thead>
            <tbody>
              {filtered.map((r) => (
                <tr key={r.id} className="border-t border-line">
                  <Td>
                    <div className="flex items-center gap-3">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={r.primary_image || "/products/placeholder.svg"}
                        alt=""
                        className="size-10 rounded bg-stage object-cover"
                      />
                      <div className="min-w-0">
                        <Link
                          href={`/admin/products/${r.id}`}
                          className="block truncate text-sm font-semibold text-ink hover:underline"
                        >
                          {r.name}
                        </Link>
                        <p className="truncate text-[11px] text-faint">{r.slug}</p>
                      </div>
                    </div>
                  </Td>
                  <Td>
                    <span className="text-xs">{r.gender}</span>
                    <span className="text-[11px] text-faint"> · {r.type}</span>
                  </Td>
                  <Td>
                    <Badge
                      tone={
                        r.status === "active" ? "green" : r.status === "draft" ? "amber" : "neutral"
                      }
                    >
                      {r.status}
                    </Badge>
                  </Td>
                  <Td>
                    <Toggle
                      checked={r.is_new === 1}
                      onChange={(v) => patch(r.id, { isNew: v })}
                      label={<span className="sr-only">New arrival</span>}
                    />
                  </Td>
                  <Td>
                    <Toggle
                      checked={r.bestseller === 1}
                      onChange={(v) => patch(r.id, { bestseller: v })}
                      label={<span className="sr-only">Bestseller</span>}
                    />
                  </Td>
                  <Td>
                    <Toggle
                      checked={r.featured === 1}
                      onChange={(v) => patch(r.id, { featured: v })}
                      label={<span className="sr-only">Featured</span>}
                    />
                  </Td>
                  <Td>
                    <Input
                      type="number"
                      min={0}
                      className="w-20"
                      defaultValue={r.priority ?? 0}
                      key={`${r.id}-${r.priority}`}
                      disabled={busy === r.id}
                      onBlur={(e) => {
                        const next = Math.max(0, Math.floor(Number(e.target.value) || 0));
                        if (next !== (r.priority ?? 0)) patch(r.id, { priority: next });
                      }}
                      aria-label={`Priority for ${r.name}`}
                    />
                  </Td>
                  <Td>
                    <Link
                      href={`/admin/products/${r.id}`}
                      className="text-xs font-semibold text-sun hover:underline"
                    >
                      Edit
                    </Link>
                  </Td>
                </tr>
              ))}
            </tbody>
          </Table>
            </div>
          </>
        )}
      </Card>
    </div>
  );
}
