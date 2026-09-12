"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import {
  api, Badge, Button, Card, ConfirmDialog, Field, IconButton,
  Input, PageHeader, Select, Spinner, Textarea, Toggle, useToast,
} from "./ui";
import { cn } from "@/lib/cn";

const GENDERS = ["Men", "Women", "Kids"] as const;
const TYPES = ["Shoes", "Flip-flops", "Sliders", "Crocs", "Boys School Shoes", "Girls School Shoes", "Sandals"];
const STATUS = ["draft", "active", "archived"] as const;

type VariantDraft = {
  size: string;
  color: string | null;
  sku: string;
  price: string;
  compareAtPrice: string;
  stock: string;
  lowStockThreshold: string;
  status: "active" | "inactive";
};
type ImageDraft = { url: string; role: string; sort: number; isPrimary: boolean };
type Draft = {
  name: string;
  slug: string;
  gender: (typeof GENDERS)[number];
  type: string;
  shortDescription: string;
  description: string;
  price: string;
  mrp: string;
  colors: string;
  status: (typeof STATUS)[number];
  featured: boolean;
  isNew: boolean;
  bestseller: boolean;
  variants: VariantDraft[];
  images: ImageDraft[];
};

const emptyVariant = (): VariantDraft => ({
  size: "", color: null, sku: "", price: "",
  compareAtPrice: "", stock: "0", lowStockThreshold: "5", status: "active",
});

const emptyDraft = (): Draft => ({
  name: "", slug: "", gender: "Men", type: "Shoes", shortDescription: "",
  description: "", price: "", mrp: "", colors: "",
  status: "draft", featured: false, isNew: true, bestseller: false,
  variants: [emptyVariant()], images: [],
});

const TYPE_GROUP: Record<(typeof GENDERS)[number], string[]> = {
  Men: ["Shoes", "Flip-flops", "Sliders"],
  Women: ["Shoes", "Flip-flops", "Sliders", "Sandals"],
  Kids: ["Shoes", "Flip-flops", "Sliders", "Crocs", "Boys School Shoes", "Girls School Shoes"],
};

export function ProductForm() {
  const { id } = useParams<{ id?: string }>();
  const isEdit = Boolean(id);
  const router = useRouter();
  const { push } = useToast();
  const [draft, setDraft] = useState<Draft>(emptyDraft);
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isEdit) return;
    (async () => {
      try {
        const data = await api<{ product: {
          id: string; name: string; slug: string; gender: string; type: string;
          short_description: string | null; description: string | null;
          price: number; mrp: number | null; colors: string; status: string;
          featured: number; is_new: number; bestseller: number;
        }; variants: Array<{
          id: string; size: string; color: string | null; sku: string; price: number;
          compare_at_price: number | null; stock: number; low_stock_threshold: number; status: string;
        }>; images: Array<{ id: string; url: string; role: string; sort: number; is_primary: number }> }>(
          `/api/admin/products/${id}`,
        );
        setDraft({
          name: data.product.name,
          slug: data.product.slug,
          gender: (data.product.gender as Draft["gender"]) || "Men",
          type: data.product.type,
          shortDescription: data.product.short_description ?? "",
          description: data.product.description ?? "",
          price: String(data.product.price),
          mrp: data.product.mrp ? String(data.product.mrp) : "",
          colors: data.product.colors,
          status: (data.product.status as Draft["status"]) || "draft",
          featured: data.product.featured === 1,
          isNew: data.product.is_new === 1,
          bestseller: data.product.bestseller === 1,
          variants: data.variants.length > 0
            ? data.variants.map((v) => ({
                size: v.size,
                color: v.color,
                sku: v.sku,
                price: String(v.price),
                compareAtPrice: v.compare_at_price ? String(v.compare_at_price) : "",
                stock: String(v.stock),
                lowStockThreshold: String(v.low_stock_threshold),
                status: v.status === "inactive" ? "inactive" : "active",
              }))
            : [emptyVariant()],
          images: data.images.map((i) => ({ url: i.url, role: i.role, sort: i.sort, isPrimary: i.is_primary === 1 })),
        });
      } catch (e) {
        setError((e as Error).message);
      } finally {
        setLoading(false);
      }
    })();
  }, [id, isEdit]);

  const set = <K extends keyof Draft>(key: K, value: Draft[K]) => setDraft((d) => ({ ...d, [key]: value }));

  const suggestions = useMemo(() => TYPE_GROUP[draft.gender], [draft.gender]);

  /* ---------- publish checklist ---------- */
  const checklist = useMemo(() => {
    const num = (s: string) => Number(s) > 0;
    const variantPricesOk = draft.variants.every((v) => num(v.price) && v.sku.trim());
    return {
      details: { label: "Name", ok: Boolean(draft.name.trim()) },
      price: { label: "Base price", ok: num(draft.price) },
      category: { label: "Category", ok: Boolean(draft.type.trim()) },
      variants: { label: "At least one variant", ok: draft.variants.length > 0 },
      skus: { label: "SKUs & variant prices", ok: variantPricesOk },
      images: { label: "At least one image", ok: draft.images.length > 0 },
    } as Record<string, { label: string; ok: boolean }>;
  }, [draft]);

  const readyCount = Object.values(checklist).filter((c) => c.ok).length;

  function onVariantChange(i: number, patch: Partial<VariantDraft>) {
    const next = [...draft.variants];
    next[i] = { ...next[i], ...patch };
    set("variants", next);
  }

  async function uploadFiles(files: FileList | null) {
    if (!files || files.length === 0) return;
    setUploading(true);
    try {
      for (const file of Array.from(files)) {
        const fd = new FormData();
        fd.append("file", file);
        const res = await api<{ ok: boolean; url: string }>("/api/admin/upload", {
          method: "POST",
          headers: {}, // content-type is set by FormData automatically
          body: fd,
        });
        set("images", [...draft.images, { url: res.url, role: "gallery", sort: draft.images.length, isPrimary: draft.images.length === 0 }]);
      }
      push("Image uploaded");
    } catch (e) {
      push((e as Error).message, "err");
    } finally {
      setUploading(false);
    }
  }

  async function save() {
    setSaving(true);
    setError("");
    const payload = {
      name: draft.name,
      slug: draft.slug,
      shortDescription: draft.shortDescription,
      description: draft.description,
      type: draft.type,
      gender: draft.gender,
      price: Math.round(Number(draft.price) || 0),
      mrp: draft.mrp ? Math.round(Number(draft.mrp)) : null,
      colors: draft.colors.split(",").map((c) => c.trim()).filter(Boolean),
      status: draft.status,
      featured: draft.featured,
      isNew: draft.isNew,
      bestseller: draft.bestseller,
      variants: draft.variants.map((v) => ({
        size: v.size,
        color: v.color?.trim() || null,
        sku: v.sku,
        price: Math.round(Number(v.price) || 0),
        compareAtPrice: v.compareAtPrice ? Math.round(Number(v.compareAtPrice)) : null,
        stock: Math.max(0, Math.floor(Number(v.stock) || 0)),
        lowStockThreshold: Math.max(0, Math.floor(Number(v.lowStockThreshold) || 5)),
        status: v.status,
      })),
      images: draft.images.map((i, idx) => ({ url: i.url, role: i.role, sort: idx, isPrimary: i.isPrimary })),
    };
    try {
      if (isEdit) {
        const res = await api<{ ok: boolean; slug: string }>(`/api/admin/products/${id}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
        if (res.slug !== draft.slug && res.slug) set("slug", res.slug);
        push("Product saved");
        router.refresh();
      } else {
        const res = await api<{ ok: boolean; id: string }>("/api/admin/products", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        push("Product created");
        router.replace(`/admin/products/${res.id}`);
      }
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setSaving(false);
    }
  }

  async function publish() {
    set("status", "active");
    await save();
  }

  if (loading) return <div className="flex justify-center py-20"><Spinner /></div>;
  if (error && isEdit) return <p className="text-sm text-red-700">{error}</p>;

  return (
    <div>
      <PageHeader
        title={isEdit ? "Edit product" : "New product"}
        description={isEdit ? `/${draft.slug}` : "Create a product in the admin catalog. It becomes live on the storefront when published."}
        actions={
          isEdit ? (
            <Button variant="danger" onClick={() => setConfirmDelete(true)}>Delete draft</Button>
          ) : undefined
        }
      />

      <div className="grid gap-5 lg:grid-cols-3">
        <div className="space-y-5 lg:col-span-2">
          <Card className="p-4">
            <h2 className="mb-3 text-sm font-semibold text-ink">Details</h2>
            <div className="grid gap-3 md:grid-cols-2">
              <div className="md:col-span-2">
                <Field label="Product name">
                  <Input value={draft.name} onChange={(e) => set("name", e.target.value)} placeholder="e.g. Men's Cloud Comfort Slider" />
                </Field>
              </div>
              <Field label="Gender">
                <Select value={draft.gender} onChange={(e) => set("gender", e.target.value as Draft["gender"])}>
                  {GENDERS.map((g) => <option key={g}>{g}</option>)}
                </Select>
              </Field>
              <Field label="Category">
                <Select value={draft.type} onChange={(e) => set("type", e.target.value)}>
                  {suggestions.map((t) => <option key={t}>{t}</option>)}
                  {!suggestions.includes(draft.type) && draft.type && <option>{draft.type}</option>}
                </Select>
              </Field>
              {isEdit && (
                <div className="md:col-span-2">
                  <Field label="URL slug" hint="Leave blank to generate automatically from the name.">
                    <Input value={draft.slug} onChange={(e) => set("slug", e.target.value)} placeholder="auto-generated" />
                  </Field>
                </div>
              )}
              <div className="md:col-span-2">
                <Field label="Short description">
                  <Input value={draft.shortDescription} onChange={(e) => set("shortDescription", e.target.value)} />
                </Field>
              </div>
              <div className="md:col-span-2">
                <Field label="Full description">
                  <Textarea value={draft.description} onChange={(e) => set("description", e.target.value)} />
                </Field>
              </div>
              <Field label="Base price (₹)">
                <Input type="number" min={0} value={draft.price} onChange={(e) => set("price", e.target.value)} placeholder="499" />
              </Field>
              <Field label="Strike-through / MRP (₹)">
                <Input type="number" min={0} value={draft.mrp} onChange={(e) => set("mrp", e.target.value)} placeholder="799" />
              </Field>
              <div className="md:col-span-2">
                <Field label="Colors" hint="Comma separated — e.g. Black, Navy Blue, Red">
                  <Input value={draft.colors} onChange={(e) => set("colors", e.target.value)} placeholder="Black, Navy Blue" />
                </Field>
              </div>
            </div>
          </Card>

          <Card className="p-4">
            <h2 className="mb-3 text-sm font-semibold text-ink">Variants (sizes, SKUs, stock)</h2>
            <div className="space-y-2">
              {draft.variants.map((v, i) => (
                <div key={i} className="grid grid-cols-2 gap-2 rounded-md border border-line p-2 md:grid-cols-8 md:items-end">
                  <Field label="Size"><Input value={v.size} onChange={(e) => onVariantChange(i, { size: e.target.value })} placeholder="UK 8" /></Field>
                  <Field label="Color"><Input value={v.color ?? ""} onChange={(e) => onVariantChange(i, { color: e.target.value })} placeholder="—" /></Field>
                  <Field label="SKU"><Input value={v.sku} onChange={(e) => onVariantChange(i, { sku: e.target.value })} placeholder="SF-MEN-8-BLK" /></Field>
                  <Field label="Price"><Input type="number" min={0} value={v.price} onChange={(e) => onVariantChange(i, { price: e.target.value })} /></Field>
                  <Field label="MRP"><Input type="number" min={0} value={v.compareAtPrice} onChange={(e) => onVariantChange(i, { compareAtPrice: e.target.value })} /></Field>
                  <Field label="Stock"><Input type="number" min={0} value={v.stock} onChange={(e) => onVariantChange(i, { stock: e.target.value })} /></Field>
                  <Field label="Low" hint="threshold"><Input type="number" min={0} value={v.lowStockThreshold} onChange={(e) => onVariantChange(i, { lowStockThreshold: e.target.value })} /></Field>
                  <div className="flex items-center justify-between gap-2 pb-1">
                    <Toggle
                      checked={v.status === "active"}
                      onChange={(b) => onVariantChange(i, { status: b ? "active" : "inactive" })}
                      label={<span className="text-xs">{v.status === "active" ? "Selling" : "Hidden"}</span>}
                    />
                    <IconButton title="Remove variant" onClick={() => set("variants", draft.variants.filter((_, idx) => idx !== i))} className="hover:border-red-300 hover:text-red-600">✕</IconButton>
                  </div>
                </div>
              ))}
              <Button variant="outline" size="sm" onClick={() => set("variants", [...draft.variants, emptyVariant()])}>
                + Add variant
              </Button>
            </div>
          </Card>

          <Card className="p-4">
            <h2 className="mb-3 text-sm font-semibold text-ink">Images</h2>
            <div className="flex flex-wrap items-start gap-3">
              {draft.images.map((img, i) => (
                <div key={i} className="relative">
                  <img src={img.url} alt="" className="size-28 rounded-md border border-line object-cover" />
                  {img.isPrimary && <span className="absolute left-1 top-1 rounded bg-sun px-1.5 py-0.5 text-[10px] font-bold text-white">MAIN</span>}
                  <button
                    onClick={() => set("images", draft.images.filter((_, idx) => idx !== i))}
                    className="absolute right-1 top-1 flex size-5 items-center justify-center rounded bg-night/70 text-xs text-white hover:bg-night"
                    title="Remove image"
                  >✕</button>
                  {!img.isPrimary && (
                    <button
                      onClick={() => set("images", draft.images.map((im, idx) => ({ ...im, isPrimary: idx === i })))}
                      className="absolute bottom-1 left-1 rounded bg-night/70 px-1.5 py-0.5 text-[10px] font-semibold text-white hover:bg-night"
                    >Make main</button>
                  )}
                </div>
              ))}
              <div className="flex size-28 flex-col items-center justify-center gap-1 rounded-md border border-dashed border-line-strong text-center">
                <label className="cursor-pointer text-xs font-semibold text-ink hover:text-sun">
                  {uploading ? <Spinner className="size-5" /> : <>Upload<br /><span className="font-normal text-faint">png/jpg/webp</span></>}
                  <input type="file" accept="image/*" multiple hidden onChange={(e) => uploadFiles(e.target.files)} />
                </label>
              </div>
            </div>
            <p className="mt-2 text-xs text-faint">Images upload to Cloudflare R2 and are served from /media/…</p>
          </Card>
        </div>

        <div className="space-y-5">
          <Card className="p-4">
            <h2 className="mb-3 text-sm font-semibold text-ink">Status</h2>
            <Field label="Visibility">
              <Select value={draft.status} onChange={(e) => set("status", e.target.value as Draft["status"])}>
                {STATUS.map((s) => <option key={s} value={s}>{s === "active" ? "Active — live on storefront" : s === "draft" ? "Draft — not visible" : "Archived — hidden"}</option>)}
              </Select>
            </Field>
            <div className="mt-4 space-y-3">
              <Toggle checked={draft.featured} onChange={(b) => set("featured", b)} label="Featured on homepage" />
              <Toggle checked={draft.isNew} onChange={(b) => set("isNew", b)} label={<>Mark as <Badge tone="blue">New</Badge></>} />
              <Toggle checked={draft.bestseller} onChange={(b) => set("bestseller", b)} label={<>Mark as <Badge tone="amber">Best</Badge></>} />
            </div>
          </Card>

          <Card className="p-4">
            <h2 className="mb-3 flex items-center justify-between text-sm font-semibold text-ink">
              Publish checklist
              <Badge tone={readyCount === Object.keys(checklist).length ? "green" : "amber"}>{readyCount}/{Object.keys(checklist).length}</Badge>
            </h2>
            <ul className="space-y-1.5 text-sm">
              {Object.entries(checklist).map(([key, item]) => (
                <li key={key} className={cn("flex items-center justify-between", item.ok ? "text-ink" : "text-faint")}>
                  <span>{item.label}</span>
                  <span className={cn("font-bold", item.ok ? "text-emerald-600" : "text-faint")}>{item.ok ? "✓" : "·"}</span>
                </li>
              ))}
            </ul>
          </Card>

          <div className="space-y-2">
            <Button onClick={() => save()} loading={saving} className="w-full">Save</Button>
            {draft.status !== "active" && (
              <Button variant="secondary" onClick={() => publish()} loading={saving} className="w-full">
                Publish live {checklist.images.ok && checklist.variants.ok ? "" : "(still incomplete)"}
              </Button>
            )}
            <Link href="/admin/products" className="block w-full">
              <Button variant="ghost" className="w-full">Back to products</Button>
            </Link>
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={confirmDelete}
        title="Permanently delete this draft?"
        message="Only drafts with no inventory or order history can be deleted. This cannot be undone. Prefer Archive once a product has sold."
        danger
        confirmLabel="Delete"
        onConfirm={async () => {
          try {
            await api(`/api/admin/products/${id}`, { method: "DELETE" });
            push("Draft deleted");
            router.push("/admin/products");
          } catch (e) {
            push((e as Error).message, "err");
            setConfirmDelete(false);
          }
        }}
        onClose={() => setConfirmDelete(false)}
      />
    </div>
  );
}