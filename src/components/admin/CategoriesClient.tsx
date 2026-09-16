"use client";

import { useEffect, useState } from "react";
import { Archive, ArchiveRestore, Plus } from "lucide-react";
import {
  api, Badge, Button, Card, EmptyState, Field, IconButton, Input, PageHeader, Select, Spinner, Table, Td, Th, useToast,
} from "./ui";

type Cat = {
  id: string;
  name: string;
  slug: string;
  gender: string | null;
  sort: number;
  status: string;
  product_count: number;
};

const GENDERS = ["", "Men", "Women", "Kids"];

export function CategoriesClient() {
  const { push } = useToast();
  const [rows, setRows] = useState<Cat[] | null>(null);
  const [name, setName] = useState("");
  const [gender, setGender] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function load() {
    const data = await api<{ categories: Cat[] }>("/api/admin/categories");
    setRows(data.categories);
  }

  useEffect(() => { load().catch((e) => setError((e as Error).message)); }, []);

  async function create() {
    if (!name.trim()) { push("Name required", "err"); return; }
    setBusy(true);
    try {
      await api("/api/admin/categories", { method: "POST", body: JSON.stringify({ name, gender: gender || null }) });
      push("Category created");
      setName("");
      setGender("");
      await load();
    } catch (e) {
      push((e as Error).message, "err");
    } finally {
      setBusy(false);
    }
  }

  async function toggleArchive(c: Cat) {
    try {
      await api(`/api/admin/categories/${c.id}`, {
        method: c.status === "active" ? "DELETE" : "PATCH",
        body: JSON.stringify({ status: "active" }),
      });
      push(c.status === "active" ? "Category archived" : "Category restored");
      await load();
    } catch (e) {
      push((e as Error).message, "err");
    }
  }

  if (error) return <p className="text-sm text-red-700">{error}</p>;
  if (!rows) return <div className="flex justify-center py-20"><Spinner /></div>;

  return (
    <div>
      <PageHeader title="Categories" description="The storefront taxonomy — gender plus category." />

      <Card className="mb-5 p-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Field label="Category name">
            <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Men Sandals" onKeyDown={(e) => e.key === "Enter" && create()} />
          </Field>
          <Field label="Gender">
            <Select value={gender} onChange={(e) => setGender(e.target.value)}>
              {GENDERS.map((g) => <option key={g || "none"} value={g}>{g || "All"} </option>)}
            </Select>
          </Field>
          <div className="flex items-end sm:col-span-2 lg:col-span-2"><Button onClick={create} loading={busy} className="w-full sm:w-auto"><Plus className="size-4" aria-hidden /> Add category</Button></div>
        </div>
        <p className="mt-2 text-xs text-faint">Slug is generated automatically from the name (e.g. Men Sandals → men-sandals).</p>
      </Card>

      <Card>
        {rows.length === 0 ? (
          <EmptyState title="No categories" />
        ) : (
          <Table>
            <thead>
              <tr>
                <Th>Name</Th>
                <Th>Slug</Th>
                <Th>Gender</Th>
                <Th>Products</Th>
                <Th>Status</Th>
                <Th className="text-right">Actions</Th>
              </tr>
            </thead>
            <tbody>
              {rows.map((c) => (
                <tr key={c.id} className="hover:bg-stage/50">
                  <Td className="font-medium text-ink">{c.name}</Td>
                  <Td className="text-xs text-faint">/{c.slug}</Td>
                  <Td className="text-ink-soft">{c.gender ?? "All"}</Td>
                  <Td className="tabular-nums text-ink-soft">{c.product_count}</Td>
                  <Td><Badge tone={c.status === "active" ? "green" : "neutral"}>{c.status}</Badge></Td>
                  <Td className="text-right">
                    <IconButton title={c.status === "active" ? "Archive" : "Restore"} aria-label={c.status === "active" ? `Archive ${c.name}` : `Restore ${c.name}`} onClick={() => toggleArchive(c)}>
                      {c.status === "active" ? <Archive aria-hidden /> : <ArchiveRestore aria-hidden />}
                    </IconButton>
                  </Td>
                </tr>
              ))}
            </tbody>
          </Table>
        )}
      </Card>
    </div>
  );
}