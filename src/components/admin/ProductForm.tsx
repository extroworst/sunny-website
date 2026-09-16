"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { Check, Plus, X } from "lucide-react";
import {
  api, Badge, Button, Card, ConfirmDialog, Field, IconButton,
  Input, PageHeader, SectionTitle, Select, Spinner, StickySaveBar, Textarea, Toggle, useToast,
} from "./ui";
import { cn } from "@/lib/cn";

const GENDERS = ["Men", "Women", "Kids"] as const;
const STATUS = ["draft", "active", "out_of_stock", "archived"] as const;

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
type ImageDraft = { id?: string; key?: string; alt?: string; url: string; role: string; sort: number; isPrimary: boolean };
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
  priority: number;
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
  status: "draft", featured: false, isNew: true, bestseller: false, priority: 0,
  variants: [emptyVariant()], images: [],
});

const TYPE_GROUP: Record<(typeof GENDERS)[number], string[]> = {
  Men: ["Shoes", "Flip-flops", "Sliders"],
  Women: ["Shoes", "Flip-flops", "Sliders", "Sandals"],
  Kids: ["Shoes", "Flip-flops", "Sliders", "Crocs", "Boys School Shoes", "Girls School Shoes"],
};

function variantStockState(stock: number, threshold: number): "out" | "low" | "in" {
  if (stock <= 0) return "out";
  if (stock <= threshold) return "low";
  return "in";
}

export function ProductForm() {
  const { id } = useParams<{ id?: string }>();
  const isEdit = Boolean(id);
  const router = useRouter();
  const { push } = useToast();
  const [draft, setDraft] = useState<Draft>(emptyDraft);
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [storage, setStorage] = useState<{ enabled: boolean; message?: string; reason?: string } | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    // Image storage state (R2 deferred until the account is configured).
    api<{ enabled: boolean; message?: string; reason?: string }>("/api/admin/upload/status")
      .then((s) => setStorage(s))
      .catch(() => setStorage({ enabled: false, message: "Unable to check image storage status." }));
  }, []);

  useEffect(() => {
    if (!isEdit) return;
    (async () => {
      try {
        const data = await api<{ product: {
          id: string; name: string; slug: string; gender: string; type: string;
          short_description: string | null; description: string | null;
          price: number; mrp: number | null; colors: string; status: string;
          featured: number; is_new: number; bestseller: number; priority?: number;
        }; variants: Array<{
          id: string; size: string; color: string | null; sku: string; price: number;
          compare_at_price: number | null; stock: number; low_stock_threshold: number; status: string;
        }>; images: Array<{ id: string; url: string; role: string; sort: number; is_primary: number; object_key: string | null; alt_text: string }> }>(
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
          priority: Number(data.product.priority ?? 0),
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
          images: data.images.map((i) => ({
            id: i.id,
            key: i.object_key ?? undefined,
            alt: i.alt_text || undefined,
            url: i.url,
            role: i.role,
            sort: i.sort,
            isPrimary: i.is_primary === 1,
          })),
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

  const totalStock = useMemo(
    () => draft.variants.reduce((n, v) => n + Math.max(0, Math.floor(Number(v.stock) || 0)), 0),
    [draft.variants],
  );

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
        const res = await api<{ ok: boolean; url: string; id?: string; key?: string }>("/api/admin/upload", {
          method: "POST",
          headers: {}, // content-type is set by FormData automatically
          body: fd,
        });
        set("images", [
          ...draft.images,
          {
            id: res.id,
            key: res.key,
            url: res.url,
            role: "gallery",
            sort: draft.images.length,
            isPrimary: draft.images.length === 0,
          },
        ]);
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
      priority: Math.max(0, Math.floor(Number(draft.priority) || 0)),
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
      images: draft.images.map((i, idx) => ({
        id: i.id,
        key: i.key,
        url: i.url,
        role: i.role,
        sort: idx,
        isPrimary: i.isPrimary,
        alt: i.alt ?? "",
      })),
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

  const saveButtons = (
    <>
      <Button onClick={() => save()} loading={saving} className="flex-1 lg:w-full">Save</Button>
      {draft.status !== "active" && (
        <Button variant="secondary" onClick={() => publish()} loading={saving} className="flex-1 lg:w-full">
          Publish{checklist.images.ok && checklist.variants.ok ? "" : " (incomplete)"}
        </Button>
      )}
    </>
  );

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

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div className="min-w-0 space-y-5 lg:col-span-2">
          {/* 1 — Basic info */}
          <Card className="p-4">
            <SectionTitle hint="Name, audience and description.">Basic info</SectionTitle>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="sm:col-span-2">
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
              <div className="sm:col-span-2">
                <Field label="Colors" hint="Comma separated — e.g. Black, Navy Blue, Red">
                  <Input value={draft.colors} onChange={(e) => set("colors", e.target.value)} placeholder="Black, Navy Blue" />
                </Field>
              </div>
              <div className="sm:col-span-2">
                <Field label="Full description">
                  <Textarea value={draft.description} onChange={(e) => set("description", e.target.value)} />
                </Field>
              </div>
            </div>
          </Card>

          {/* 2 — Pricing */}
          <Card className="p-4">
            <SectionTitle hint="Storefront price. Per-size prices live under Variants.">Pricing</SectionTitle>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Field label="Base price (₹)">
                <Input type="number" min={0} value={draft.price} onChange={(e) => set("price", e.target.value)} placeholder="499" />
              </Field>
              <Field label="Strike-through / MRP (₹)">
                <Input type="number" min={0} value={draft.mrp} onChange={(e) => set("mrp", e.target.value)} placeholder="799" />
              </Field>
            </div>
          </Card>

          {/* 3 — Media */}
          <Card className="p-4">
            <SectionTitle hint="First image is the storefront cover.">Media</SectionTitle>
            {storage !== null && !storage.enabled && (
              <p className="mb-3 rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
                Image uploads are temporarily unavailable. Cloud storage is being configured.
                {storage.message ? ` ${storage.message}` : ""}
              </p>
            )}
            <div className="flex flex-wrap items-start gap-3">
              {draft.images.map((img, i) => (
                <div key={i} className="relative">
                  <img src={img.url} alt="" className="size-28 rounded-md border border-line object-cover" />
                  {img.isPrimary && <span className="absolute left-1 top-1 rounded bg-sun px-1.5 py-0.5 text-[10px] font-bold text-white">MAIN</span>}
                  <button
                    type="button"
                    onClick={() => set("images", draft.images.filter((_, idx) => idx !== i))}
                    className="absolute right-1 top-1 flex size-11 cursor-pointer items-center justify-center rounded bg-night/70 text-white hover:bg-night"
                    title="Remove image"
                    aria-label="Remove image"
                  ><X className="size-4" aria-hidden /></button>
                  {!img.isPrimary && (
                    <button
                      type="button"
                      onClick={() => set("images", draft.images.map((im, idx) => ({ ...im, isPrimary: idx === i })))}
                      className="absolute bottom-1 left-1 min-h-11 cursor-pointer rounded bg-night/70 px-2 py-1 text-[11px] font-semibold text-white hover:bg-night"
                    >Make main</button>
                  )}
                </div>
              ))}
              {storage !== null && !storage.enabled ? (
                <div className="flex size-28 flex-col items-center justify-center gap-1 rounded-md border border-dashed border-line-strong bg-paper text-center">
                  <span className="text-xs text-faint">Uploads<br /><span className="font-normal">unavailable</span></span>
                </div>
              ) : (
                <div className="flex size-28 flex-col items-center justify-center gap-1 rounded-md border border-dashed border-line-strong text-center">
                  <label className="cursor-pointer text-xs font-semibold text-ink hover:text-sun">
                    {uploading ? <Spinner className="size-5" /> : <>Upload<br /><span className="font-normal text-faint">png/jpg/webp</span></>}
                    <input type="file" accept="image/*" multiple hidden onChange={(e) => uploadFiles(e.target.files)} />
                  </label>
                </div>
              )}
            </div>
            <p className="mt-2 text-xs text-faint">
              {storage !== null && !storage.enabled
                ? "You can still save this product as a draft. Add an image before publishing."
                : "Images upload to Cloudflare R2 and are served from /media/…"}
            </p>
          </Card>

          {/* 4 — Variants (footwear: size / color / SKU / price) */}
          <Card className="p-4">
            <SectionTitle hint="One row per size–color combination. Each variant needs a unique SKU and its own price.">Variants</SectionTitle>
            <div className="space-y-2">
              {draft.variants.map((v, i) => (
                <div key={i} className="rounded-md border border-line p-3">
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <span className="text-xs font-bold uppercase tracking-wide text-ink-soft">
                      Variant {i + 1}{v.size ? ` — UK ${v.size}` : ""}{v.color ? ` / ${v.color}` : ""}
                    </span>
                    <IconButton title="Remove variant" aria-label={`Remove variant ${i + 1}`} onClick={() => set("variants", draft.variants.filter((_, idx) => idx !== i))} className="hover:border-red-300 hover:text-red-600"><X aria-hidden /></IconButton>
                  </div>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-3">
                    <Field label="Size (UK)"><Input value={v.size} onChange={(e) => onVariantChange(i, { size: e.target.value })} placeholder="8" inputMode="numeric" /></Field>
                    <Field label="Color"><Input value={v.color ?? ""} onChange={(e) => onVariantChange(i, { color: e.target.value })} placeholder="Black" /></Field>
                    <Field label="SKU"><Input value={v.sku} onChange={(e) => onVariantChange(i, { sku: e.target.value })} placeholder="SF-MEN-8-BLK" className="font-mono" /></Field>
                    <Field label="Price (₹)"><Input type="number" min={0} value={v.price} onChange={(e) => onVariantChange(i, { price: e.target.value })} /></Field>
                    <Field label="MRP (₹)"><Input type="number" min={0} value={v.compareAtPrice} onChange={(e) => onVariantChange(i, { compareAtPrice: e.target.value })} /></Field>
                    <div className="flex items-end pb-1">
                      <Toggle
                        checked={v.status === "active"}
                        onChange={(b) => onVariantChange(i, { status: b ? "active" : "inactive" })}
                        label={<span className="text-xs">{v.status === "active" ? "Selling" : "Hidden"}</span>}
                      />
                    </div>
                  </div>
                </div>
              ))}
              <Button variant="outline" size="sm" onClick={() => set("variants", [...draft.variants, emptyVariant()])}>
                <Plus className="size-4" aria-hidden /> Add variant
              </Button>
            </div>
          </Card>

          {/* 5 — Inventory (variant stock levels) */}
          <Card className="p-4">
            <SectionTitle hint="Stock is tracked per variant. Adjust carefully — every change is audited.">Inventory</SectionTitle>
            <p className="mb-3 text-sm text-ink-soft">Total stock across variants: <span className="font-bold tabular-nums text-ink">{totalStock}</span></p>
            <ul className="divide-y divide-line rounded-md border border-line">
              {draft.variants.map((v, i) => {
                const stockNum = Math.max(0, Math.floor(Number(v.stock) || 0));
                const threshold = Math.max(0, Math.floor(Number(v.lowStockThreshold) || 0));
                const st = variantStockState(stockNum, threshold);
                return (
                  <li key={i} className="flex flex-col gap-2 p-3 sm:flex-row sm:items-end">
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-ink">
                        {v.size ? `UK ${v.size}` : `Variant ${i + 1}`}{v.color ? ` / ${v.color}` : ""}
                      </p>
                      <p className="truncate font-mono text-[11px] text-faint">{v.sku || "no SKU yet"}</p>
                      <div className="mt-1">
                        <Badge tone={st === "out" ? "red" : st === "low" ? "amber" : "green"}>
                          {st === "out" ? "OUT OF STOCK" : st === "low" ? "LOW STOCK" : "IN STOCK"}
                        </Badge>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-2 sm:w-64">
                      <Field label="Stock"><Input type="number" min={0} value={v.stock} onChange={(e) => onVariantChange(i, { stock: e.target.value })} /></Field>
                      <Field label="Low at" hint="threshold"><Input type="number" min={0} value={v.lowStockThreshold} onChange={(e) => onVariantChange(i, { lowStockThreshold: e.target.value })} /></Field>
                    </div>
                  </li>
                );
              })}
            </ul>
          </Card>

          {/* 6 — SEO */}
          <Card className="p-4">
            <SectionTitle hint="How this product appears in search and listings.">SEO</SectionTitle>
            <div className="grid grid-cols-1 gap-3">
              {isEdit && (
                <Field label="URL slug" hint="Leave blank to generate automatically from the name.">
                  <Input value={draft.slug} onChange={(e) => set("slug", e.target.value)} placeholder="auto-generated" className="font-mono" />
                </Field>
              )}
              <Field label="Short description" hint="One line for cards and search results.">
                <Input value={draft.shortDescription} onChange={(e) => set("shortDescription", e.target.value)} />
              </Field>
            </div>
          </Card>
        </div>

        {/* 7 — Publish sidebar */}
        <div className="min-w-0 space-y-5">
          <Card className="p-4">
            <SectionTitle>Publish</SectionTitle>
            <div className="mb-3">
              <Field label="Priority">
                <Input
                  type="number"
                  min={0}
                  value={String(draft.priority ?? 0)}
                  onChange={(e) => set("priority", Math.max(0, Math.floor(Number(e.target.value) || 0)))}
                />
              </Field>
              <p className="mt-1 text-[11px] text-faint">Higher priority ranks first on the storefront among active products.</p>
            </div>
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
                  <span className={cn("flex size-5 items-center justify-center rounded-full", item.ok ? "bg-emerald-100 text-emerald-700" : "bg-stage text-faint")}>
                    {item.ok ? <Check className="size-3" aria-hidden /> : <span aria-hidden>·</span>}
                  </span>
                </li>
              ))}
            </ul>
          </Card>

          <div className="hidden space-y-2 lg:block">
            {saveButtons}
            {storage !== null && !storage.enabled && !checklist.images.ok && (
              <p className="text-xs leading-snug text-amber-700">
                Uploads are unavailable right now, so an image can&apos;t be added yet. Save as a draft — an
                image is required before this product goes live.
              </p>
            )}
            <Link href="/admin/products" className="block w-full">
              <Button variant="ghost" className="w-full">Back to products</Button>
            </Link>
          </div>
        </div>
      </div>

      {error && !isEdit && <p className="mt-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}

      <StickySaveBar>
        {saveButtons}
      </StickySaveBar>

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
