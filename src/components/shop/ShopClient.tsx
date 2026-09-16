"use client";

import { useSearchParams, useRouter, usePathname } from "next/navigation";
import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, RotateCcw, SlidersHorizontal, X } from "lucide-react";
import { cn } from "@/lib/cn";
import {
  filterProducts,
  ALL as staticProductsList,
  capitalize,
  type SortKey,
} from "@/lib/products";
import { formatColor, formatSize } from "@/lib/format";
import { ProductCard } from "@/components/product/ProductCard";
import { Reveal } from "@/components/Reveal";
import { Modal } from "@/components/Modal";
import type { Product } from "@/lib/data.gen";

const GENDERS = [
  { key: "", label: "All" },
  { key: "men", label: "Men" },
  { key: "women", label: "Women" },
  { key: "kids", label: "Kids" },
];

const BADGES = [
  { key: "", label: "Any" },
  { key: "new", label: "New" },
  { key: "best", label: "Bestsellers" },
];

// IMPORTANT: matches the original cap semantics — keys 250/400/600 filter by
// an upper bound (price <= max), while "900" applies no cap (original behaviour).
const PRICE_STEPS: { key: string; label: string; max: number | null }[] = [
  { key: "", label: "Any price", max: null },
  { key: "250", label: "Under ₹250", max: 250 },
  { key: "400", label: "₹250 – ₹400", max: 400 },
  { key: "600", label: "₹400 – ₹600", max: 600 },
  { key: "900", label: "₹600+", max: null },
];

const SORTS = [
  { key: "featured", label: "Featured" },
  { key: "latest", label: "Newest" },
  { key: "popular", label: "Popularity" },
  { key: "price-asc", label: "Price · Low to high" },
  { key: "price-desc", label: "Price · High to low" },
];

const PAGE_SIZE = 12;

/** Small bordered segment chip used inside the filter drawer / sheet. */
function OptionChip({
  active,
  onClick,
  children,
  className,
  title,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
  className?: string;
  title?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      title={title}
      className={cn(
        "inline-flex min-h-10 items-center justify-center gap-2 border px-3.5 py-2 text-[11px] font-extrabold uppercase tracking-[0.14em] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sun",
        active
          ? "border-ink bg-ink text-fog"
          : "border-ink/20 text-ink-soft hover:border-ink hover:text-ink",
        className
      )}
    >
      {children}
    </button>
  );
}

/** A labelled filter group: label + wrapping chips. */
function OptionGroup({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <fieldset className="flex flex-wrap items-center gap-1.5">
      <legend className="mb-2 w-full text-[10px] font-extrabold uppercase tracking-[0.26em] text-faint">
        {label}
      </legend>
      {children}
    </fieldset>
  );
}

type FilterState = {
  gender: string;
  type: string;
  size: string;
  color: string;
  price: string;
  badge: string;
  sort: string;
};

const DEFAULT_STATE: FilterState = {
  gender: "",
  type: "",
  size: "",
  color: "",
  price: "",
  badge: "",
  sort: "featured",
};

export function ShopClient({
  products: catalog,
  total,
}: {
  products?: Product[];
  total?: number;
}) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();

  const [desktopFilters, setDesktopFilters] = useState(false);
  const [mobileFilters, setMobileFilters] = useState(false);
  const [mobileSort, setMobileSort] = useState(false);
  const [sortOpen, setSortOpen] = useState(false);
  const sortRef = useRef<HTMLDivElement>(null);

  // Catalog is the server-merged static + admin catalog when provided,
  // otherwise the static catalog (identical behaviour to before).
  const allProducts: Product[] = catalog ?? staticProductsList;

  const allTypes = useMemo(
    () => [...new Set(allProducts.map((p) => p.type))].sort(),
    [allProducts],
  );
  // Size options are normalized with formatSize so the committed filter value
  // matches what filterProducts compares (formatSize(size) === filter).
  // Raw catalog sizes ("6 UK", "11UK_ K") would otherwise never match.
  const allSizeOptions = useMemo(
    () => [...new Set(allProducts.flatMap((p) => p.sizes).map((s) => formatSize(s)))].sort(
      (a, b) => Number(a.match(/\d+/) ?? 0) - Number(b.match(/\d+/) ?? 0) || a.localeCompare(b),
    ),
    [allProducts],
  );
  const allColorOptions = useMemo(
    () => [...new Set(allProducts.flatMap((p) => p.colors))].sort(),
    [allProducts],
  );

  // Derive the authoritative filter state from the URL (single source of truth).
  const state = useMemo<FilterState>(
    () => ({
      gender: searchParams.get("gender") || "",
      type: searchParams.get("type") || "",
      sort: searchParams.get("sort") || "featured",
      size: searchParams.get("size") || "",
      color: searchParams.get("color") || "",
      price: searchParams.get("price") || "",
      badge: searchParams.get("badge") || "",
    }),
    [searchParams]
  );
  const q = searchParams.get("q") || "";
  const group = searchParams.get("group") || "";

  // Local draft used while the drawer/sheet is open (Apply commits to URL).
  const [draft, setDraft] = useState<FilterState>(state);
  const openDraftFrom = (s: FilterState) => {
    setDraft(s);
    setDesktopFilters(true);
  };

  const products = useMemo(() => {
    const priceStep = PRICE_STEPS.find((s) => s.key === state.price);
    const base = filterProducts({
      gender: (state.gender as "men" | "women" | "kids") || undefined,
      type: state.type || undefined,
      q: q || undefined,
      size: state.size || undefined,
      color: state.color || undefined,
      maxPrice: priceStep?.max ?? undefined,
      badge: (state.badge as "new" | "best") || undefined,
      sort: (state.sort as SortKey) || "featured",
    }, allProducts);
    if (group === "bestsellers") return base.filter((p) => p.bestseller);
    if (group === "shoes") return base.filter((p) => p.type === "Shoes");
    return base;
  }, [state, q, group]);

  const updateParams = (patch: Partial<Record<keyof FilterState, string> | { q: string; group: string }>) => {
    const next = new URLSearchParams(searchParams.toString());
    for (const [k, v] of Object.entries(patch)) {
      if (v) next.set(k, v);
      else next.delete(k);
    }
    startTransition(() => {
      router.replace(`${pathname}?${next.toString()}`, { scroll: false });
    });
  };

  const commitDraft = () => {
    updateParams({ ...draft, sort: state.sort });
    setDesktopFilters(false);
    setMobileFilters(false);
  };

  const clearDraft = () => setDraft({ ...DEFAULT_STATE, sort: state.sort });

  const clearAll = () =>
    updateParams({ gender: "", type: "", q: "", group: "", size: "", color: "", price: "", badge: "", sort: "" });

  // Close the sort popover on outside click.
  useEffect(() => {
    if (!sortOpen) return;
    const onPointer = (e: PointerEvent) => {
      if (sortRef.current && !sortRef.current.contains(e.target as Node)) setSortOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSortOpen(false);
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [sortOpen]);

  // Filter option builders (draft-driven), shared by drawer and sheet.
  const renderPanel = (s: FilterState, set: (patch: Partial<FilterState>) => void) => (
    <div className="flex flex-col gap-7">
      <OptionGroup label="Gender">
        {GENDERS.map((g) => (
          <OptionChip key={g.key || "all"} active={s.gender === g.key} onClick={() => set({ gender: s.gender === g.key ? "" : g.key })}>
            {g.label}
          </OptionChip>
        ))}
      </OptionGroup>

      <OptionGroup label="Category">
        {allTypes.map((t) => {
          const slug = t.toLowerCase().replace(/\s+/g, "-");
          const isAliased = t.includes("School");
          const slugToUse = isAliased ? "school-shoes" : slug;
          return (
            <OptionChip
              key={t}
              active={s.type === slugToUse}
              onClick={() => set({ type: s.type === slugToUse ? "" : slugToUse })}
            >
              {t.replace("Boys ", "").replace("Girls ", "")}
            </OptionChip>
          );
        })}
      </OptionGroup>

      <OptionGroup label="Size">
        {allSizeOptions.map((sz) => (
          <OptionChip key={sz} active={s.size === sz} onClick={() => set({ size: s.size === sz ? "" : sz })}>
            {sz}
          </OptionChip>
        ))}
      </OptionGroup>

      <OptionGroup label="Colour">
        {allColorOptions.map((c) => (
          <OptionChip key={c} active={s.color === c} onClick={() => set({ color: s.color === c ? "" : c })} title={formatColor(c)}>
            {formatColor(c)}
          </OptionChip>
        ))}
      </OptionGroup>

      <OptionGroup label="Price">
        {PRICE_STEPS.map((ps) => (
          <OptionChip
            key={ps.key || "any"}
            active={s.price === ps.key}
            onClick={() => set({ price: s.price === ps.key ? "" : ps.key })}
          >
            {ps.label}
          </OptionChip>
        ))}
      </OptionGroup>

      <OptionGroup label="Offer">
        {BADGES.map((b) => (
          <OptionChip key={b.key || "any"} active={s.badge === b.key} onClick={() => set({ badge: s.badge === b.key ? "" : b.key })}>
            {b.label}
          </OptionChip>
        ))}
      </OptionGroup>
    </div>
  );

  const gridKey = [state.gender, state.type, state.sort, q, group, state.size, state.color, state.price, state.badge].join("|");
  const activeType = state.type ? state.type.replace(/-/g, " ") : null;
  const activeGender = GENDERS.find((g) => g.key === state.gender)?.label;
  const hasFilters = Boolean(state.gender || state.type || q || group || state.size || state.color || state.price || state.badge);
  const activeCount = [state.gender, state.type, q, group, state.size, state.color, state.price, state.badge].filter(Boolean).length;
  const activePriceLabel = PRICE_STEPS.find((s) => s.key === state.price)?.label;

  let heading = "The collection";
  if (group === "bestsellers" || state.badge === "best") heading = "Bestsellers";
  else if (group === "shoes") heading = "Shoes";
  else if (state.badge === "new") heading = "New in";
  else if (q) heading = `Results · "${q}"`;
  else if (activeType) heading = capitalize(activeType);
  else if (state.gender === "men") heading = "Men";
  else if (state.gender === "women") heading = "Women";
  else if (state.gender === "kids") heading = "Kids";

  const currentSort = SORTS.find((s) => s.key === state.sort) ?? SORTS[0];

  return (
    <div className="min-h-screen bg-fog pb-28 pt-24 lg:pt-32">
      <div className="mx-auto w-full max-w-[1500px] px-6 sm:px-8 lg:px-14">
        <p className="flex items-center gap-3 text-[10px] font-extrabold uppercase tracking-[0.3em] text-ink-soft">
          <span className="h-px w-8 bg-sun" aria-hidden />
          Sunny shop
        </p>
        <div className="mt-3 flex flex-wrap items-end justify-between gap-6">
          <h1 className="font-display text-[clamp(2.8rem,8vw,8.5rem)] uppercase leading-[0.85] tracking-[-0.02em] text-ink">
            {heading}
          </h1>
          <p className="pb-3 text-[12px] font-bold uppercase tracking-[0.22em] text-ink-soft">
            {products.length} {products.length === 1 ? "style" : "styles"}
            {activeGender ? ` · ${activeGender}` : ""}
          </p>
        </div>
      </div>

      {/* Sticky discovery: gender context + filter / sort */}
      <div className="sticky top-[4.75rem] z-30 mt-8 border-y border-line bg-fog/90 backdrop-blur-md supports-[backdrop-filter]:bg-fog/80">
        <div className="mx-auto w-full max-w-[1500px] px-6 sm:px-8 lg:px-14">
          <div className="flex gap-2 overflow-x-auto py-2.5 no-scrollbar" role="navigation" aria-label="Shop by gender">
            {GENDERS.map((g) => (
              <button
                key={g.key || "all"}
                type="button"
                onClick={() => updateParams({ gender: g.key })}
                aria-pressed={state.gender === g.key}
                className={cn(
                  "inline-flex min-h-10 shrink-0 items-center rounded-full border px-4 text-[11px] font-extrabold uppercase tracking-[0.16em] transition-colors",
                  state.gender === g.key
                    ? "border-ink bg-ink text-fog"
                    : "border-ink/15 text-ink-soft hover:border-ink hover:text-ink"
                )}
              >
                {g.label}
              </button>
            ))}
          </div>
          <div className="flex min-h-[52px] items-center justify-between gap-3 border-t border-line py-2">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => (window.innerWidth < 1024 ? setMobileFilters(true) : openDraftFrom(state))}
                aria-haspopup="dialog"
                aria-label={hasFilters ? `Filter, ${activeCount} active` : "Open filters"}
                className={cn(
                  "inline-flex min-h-10 items-center gap-2 border px-4 text-[11px] font-extrabold uppercase tracking-[0.16em] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sun",
                  hasFilters ? "border-ink bg-ink text-fog hover:bg-sun hover:border-sun" : "border-ink/20 text-ink hover:border-ink"
                )}
              >
                <SlidersHorizontal className="h-3.5 w-3.5" strokeWidth={1.8} />
                Filters
                {activeCount > 0 ? (
                  <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-sun px-1.5 text-[10px] text-white">
                    {activeCount}
                  </span>
                ) : null}
              </button>

              {/* Sort (desktop) */}
              <div ref={sortRef} className="relative hidden lg:block">
                <button
                  type="button"
                  onClick={() => setSortOpen((o) => !o)}
                  aria-haspopup="listbox"
                  aria-expanded={sortOpen}
                  aria-label={`Sort by, current: ${currentSort.label}`}
                  className="inline-flex min-h-10 items-center gap-2 border border-ink/20 px-4 text-[11px] font-extrabold uppercase tracking-[0.16em] text-ink transition-colors hover:border-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sun"
                >
                  Sort · {currentSort.label}
                  <span className={cn("text-sun transition-transform duration-200", sortOpen && "rotate-180")} aria-hidden>
                    ▾
                  </span>
                </button>
                <AnimatePresence>
                  {sortOpen ? (
                    <motion.ul
                      role="listbox"
                      aria-label="Sort options"
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.16 }}
                      className="absolute left-0 top-full z-40 mt-2 w-60 border border-line bg-fog shadow-xl"
                    >
                      {SORTS.map((s) => (
                        <li key={s.key} role="option" aria-selected={state.sort === s.key}>
                          <button
                            type="button"
                            onClick={() => {
                              updateParams({ sort: s.key });
                              setSortOpen(false);
                            }}
                            className={cn(
                              "flex w-full items-center justify-between px-4 py-3 text-left text-[11px] font-extrabold uppercase tracking-[0.16em] transition-colors hover:bg-ink/5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-sun",
                              state.sort === s.key ? "text-ink" : "text-ink-soft"
                            )}
                          >
                            {s.label}
                            {state.sort === s.key ? <Check className="h-3.5 w-3.5 text-sun" strokeWidth={2.2} /> : null}
                          </button>
                        </li>
                      ))}
                    </motion.ul>
                  ) : null}
                </AnimatePresence>
              </div>
            </div>

            {/* Sort (mobile) */}
            <div className="flex items-center gap-2 lg:hidden">
              <button
                type="button"
                onClick={() => setMobileSort(true)}
                aria-haspopup="dialog"
                aria-label={`Sort by, current: ${currentSort.label}`}
                className="inline-flex min-h-10 items-center gap-2 border border-ink/20 px-4 text-[11px] font-extrabold uppercase tracking-[0.16em] text-ink transition-colors hover:border-ink"
              >
                Sort
                <span className="text-sun" aria-hidden>▾</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Active filter chips */}
      {hasFilters ? (
        <div className="mx-auto mt-4 w-full max-w-[1500px] px-6 sm:px-8 lg:px-14">
          <div className="flex flex-wrap items-center gap-2">
            {q ? <ActiveChip onRemove={() => updateParams({ q: "" })}>“{q}”</ActiveChip> : null}
            {state.gender ? (
              <ActiveChip onRemove={() => updateParams({ gender: "" })}>{activeGender ?? state.gender}</ActiveChip>
            ) : null}
            {state.type ? (
              <ActiveChip onRemove={() => updateParams({ type: "" })}>{capitalize(activeType ?? state.type)}</ActiveChip>
            ) : null}
            {state.size ? <ActiveChip onRemove={() => updateParams({ size: "" })}>{state.size}</ActiveChip> : null}
            {state.color ? (
              <ActiveChip onRemove={() => updateParams({ color: "" })}>{formatColor(state.color)}</ActiveChip>
            ) : null}
            {activePriceLabel && state.price ? (
              <ActiveChip onRemove={() => updateParams({ price: "" })}>{activePriceLabel}</ActiveChip>
            ) : null}
            {state.badge ? (
              <ActiveChip onRemove={() => updateParams({ badge: "" })}>
                {state.badge === "new" ? "New" : "Bestsellers"}
              </ActiveChip>
            ) : null}
            {group === "bestsellers" ? <ActiveChip onRemove={() => updateParams({ group: "" })}>Bestsellers</ActiveChip> : null}
            {group === "shoes" ? <ActiveChip onRemove={() => updateParams({ group: "" })}>Shoes</ActiveChip> : null}

            <button
              type="button"
              onClick={clearAll}
              className="ml-1 inline-flex items-center gap-1.5 px-2 py-1.5 text-[11px] font-extrabold uppercase tracking-[0.16em] text-sun transition-colors hover:text-sun-deep focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sun"
            >
              <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.8} /> Clear all
            </button>
          </div>
        </div>
      ) : null}

      <div className="mx-auto mt-6 w-full max-w-[1500px] px-6 sm:px-8 lg:px-14">
        <ResultsGrid key={gridKey} products={products} total={total ?? 0} pending={isPending} onClear={clearAll} />
      </div>

      {/* Desktop filter drawer (right) */}
      <Modal open={desktopFilters} onClose={() => setDesktopFilters(false)} label="Filters" side="right">
        <div className="flex h-full flex-col">
          <div className="border-b border-line px-6 py-5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-2xl uppercase leading-none tracking-tight text-ink">
                Filters
              </h2>
              <button
                type="button"
                onClick={() => setDesktopFilters(false)}
                aria-label="Close filters"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-line-strong text-ink transition-colors hover:border-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sun"
              >
                <X className="h-5 w-5" strokeWidth={1.6} />
              </button>
            </div>
            <p className="mt-2 text-[11px] font-bold uppercase tracking-[0.16em] text-ink-soft">
              {draftCount(draft)} selected · {products.length} {products.length === 1 ? "style" : "styles"}
            </p>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto px-6 py-6 pr-3">
            {renderPanel(draft, (patch) => setDraft((d) => ({ ...d, ...patch })))}
          </div>

          <div className="border-t border-line px-6 py-4">
            <div className="flex gap-3">
              <button
                type="button"
                onClick={clearDraft}
                className="flex min-h-12 flex-1 items-center justify-center gap-2 border border-ink/25 px-4 text-[11px] font-extrabold uppercase tracking-[0.2em] text-ink transition-colors hover:border-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sun"
              >
                <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.8} /> Clear all
              </button>
              <button
                type="button"
                onClick={commitDraft}
                className="flex min-h-12 flex-1 items-center justify-center bg-sun px-4 text-[11px] font-extrabold uppercase tracking-[0.24em] text-white transition-colors hover:bg-sun-deep focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
              >
                Apply filters
              </button>
            </div>
          </div>
        </div>
      </Modal>

      {/* Mobile filter sheet (bottom) */}
      <Modal open={mobileFilters} onClose={() => setMobileFilters(false)} label="Filters" side="bottom">
        <div className="flex max-h-[88vh] flex-col">
          <div className="flex items-center justify-between border-b border-line px-5 py-4">
            <h2 className="font-display text-2xl uppercase leading-none tracking-tight text-ink">Filters</h2>
            <button
              type="button"
              onClick={() => setMobileFilters(false)}
              aria-label="Close filters"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-line-strong text-ink transition-colors hover:border-ink"
            >
              <X className="h-5 w-5" strokeWidth={1.6} />
            </button>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5">
            {renderPanel(draft, (patch) => setDraft((d) => ({ ...d, ...patch })))}
          </div>

          <div className="border-t border-line px-5 py-4">
            <div className="flex flex-col gap-3">
              <button
                type="button"
                onClick={clearDraft}
                className="inline-flex min-h-12 items-center justify-center gap-2 border border-ink/25 px-4 text-[11px] font-extrabold uppercase tracking-[0.2em] text-ink transition-colors hover:border-ink"
              >
                <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.8} /> Clear all
              </button>
              <button
                type="button"
                onClick={commitDraft}
                className="bg-sun py-4 text-[11px] font-extrabold uppercase tracking-[0.24em] text-white transition-colors hover:bg-sun-deep"
              >
                Show {draftResultCount(draft)} {draftResultCount(draft) === 1 ? "style" : "styles"}
              </button>
            </div>
          </div>
        </div>
      </Modal>

      {/* Mobile sort sheet */}
      <Modal open={mobileSort} onClose={() => setMobileSort(false)} label="Sort" side="bottom">
        <div className="flex max-h-[70vh] flex-col">
          <div className="flex items-center justify-between border-b border-line px-5 py-4">
            <h2 className="font-display text-2xl uppercase leading-none tracking-tight text-ink">Sort</h2>
            <button
              type="button"
              onClick={() => setMobileSort(false)}
              aria-label="Close sort"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-line-strong text-ink transition-colors hover:border-ink"
            >
              <X className="h-5 w-5" strokeWidth={1.6} />
            </button>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto p-2">
            {SORTS.map((s) => (
              <button
                key={s.key}
                type="button"
                onClick={() => {
                  updateParams({ sort: s.key });
                  setMobileSort(false);
                }}
                aria-pressed={state.sort === s.key}
                className={cn(
                  "flex w-full items-center justify-between gap-3 px-4 py-4 text-left text-[11px] font-extrabold uppercase tracking-[0.16em] transition-colors hover:bg-ink/5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-sun",
                  state.sort === s.key ? "text-ink" : "text-ink-soft"
                )}
              >
                {s.label}
                {state.sort === s.key ? <Check className="h-4 w-4 text-sun" strokeWidth={2.2} /> : null}
              </button>
            ))}
          </div>
        </div>
      </Modal>
    </div>
  );

  function draftCount(d: FilterState) {
    return [d.gender, d.type, d.size, d.color, d.price, d.badge].filter(Boolean).length;
  }

  function draftResultCount(d: FilterState) {
    const priceStep = PRICE_STEPS.find((s) => s.key === d.price);
    const base = filterProducts({
      gender: (d.gender as "men" | "women" | "kids") || undefined,
      type: d.type || undefined,
      size: d.size || undefined,
      color: d.color || undefined,
      maxPrice: priceStep?.max ?? undefined,
      badge: (d.badge as "new" | "best") || undefined,
      sort: (state.sort as SortKey) || "featured",
    }, allProducts);
    return group === "bestsellers" ? base.filter((p) => p.bestseller).length : group === "shoes" ? base.filter((p) => p.type === "Shoes").length : base.length;
  }
}

function ResultsGrid({
  products,
  total,
  pending,
  onClear,
}: {
  products: Product[];
  total: number;
  pending: boolean;
  onClear: () => void;
}) {
  const [visible, setVisible] = useState(PAGE_SIZE);
  const sentinelRef = useRef<HTMLDivElement>(null);
  const hasMore = visible < products.length;

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel || !hasMore) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) setVisible((v) => v + PAGE_SIZE);
      },
      { rootMargin: "600px 0px" }
    );
    io.observe(sentinel);
    return () => io.disconnect();
  }, [hasMore]);

  const shown = products.slice(0, visible);

  if (pending) {
    return (
      <div className="py-16 text-center" role="status" aria-live="polite">
        <span className="inline-block h-6 w-6 animate-spin rounded-full border-2 border-line-strong border-t-sun" />
        <span className="sr-only">Updating results</span>
      </div>
    );
  }

  if (shown.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-28 text-center">
        <p className="font-display text-4xl uppercase leading-none tracking-tight text-ink">
          No products found
        </p>
        <p className="mt-4 max-w-sm text-sm text-ink-soft">
          Nothing matches these filters. Try another size, clear filters, or browse the full collection.
        </p>
        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={onClear}
            className="inline-flex min-h-12 items-center gap-2 bg-ink px-8 text-[11px] font-extrabold uppercase tracking-[0.24em] text-fog transition-colors hover:bg-sun focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sun"
          >
            <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.8} /> Clear all filters
          </button>
          <a
            href="/shop"
            className="inline-flex min-h-12 items-center border border-ink px-8 text-[11px] font-extrabold uppercase tracking-[0.24em] text-ink transition-colors hover:bg-ink hover:text-fog"
          >
            View all products
          </a>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="-mx-6 sm:mx-0">
        <div className="grid grid-cols-2 gap-px bg-line sm:grid-cols-3 lg:grid-cols-4">
          {shown.map((p, i) => (
            <div key={p.id} className="min-w-0 bg-fog pb-1">
              <Reveal y={20} className="h-full">
                <ProductCard
                  product={p}
                  index={i + 1}
                  sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                  priority={i < 4}
                />
              </Reveal>
            </div>
          ))}
        </div>
      </div>

      {hasMore ? <div ref={sentinelRef} className="h-24" aria-hidden /> : null}

      {!hasMore && products.length > 0 ? (
        <p className="mt-10 text-center text-[10px] font-extrabold uppercase tracking-[0.26em] text-faint">
          You’ve seen all {products.length} of {total} styles
        </p>
      ) : null}
    </>
  );
}

function ActiveChip({ children, onRemove }: { children: React.ReactNode; onRemove: () => void }) {
  return (
    <span className="inline-flex min-h-8 items-center gap-1.5 rounded-full border border-line-strong bg-paper pl-3 pr-1.5 text-[10px] font-bold uppercase tracking-[0.12em] text-ink">
      {children}
      <button
        type="button"
        onClick={onRemove}
        aria-label={`Remove filter ${typeof children === "string" ? children : "active"}`}
        className="flex h-5 w-5 items-center justify-center rounded-full text-ink-soft transition-colors hover:bg-ink hover:text-fog focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sun"
      >
        <X className="h-3 w-3" strokeWidth={2} />
      </button>
    </span>
  );
}