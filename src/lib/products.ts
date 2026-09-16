import { products } from "./data.gen";
import type { Product, ProductGender } from "./data.gen";
import { formatColor, formatSize } from "./format";

export const ALL = products;

export const PRODUCT_COUNT = ALL.length;

export const NEW_ARRIVALS = ALL.filter((p) => p.isNew);
export const BESTSELLERS = ALL.filter((p) => p.bestseller);

export function getProductBySlug(slug: string): Product | undefined {
  return ALL.find((p) => p.slug === slug);
}

export function getProductById(id: number): Product | undefined {
  return ALL.find((p) => p.id === id);
}

export function capitalize(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

export function slugify(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

export type SortKey = "featured" | "latest" | "price-asc" | "price-desc" | "popular";

/**
 * Keyword map so everyday search terms resolve to real catalog data.
 * Keyed by lowercase query; value is what it can surface (matched against
 * name / type / gender / colors / slug).
 */
const SEARCH_KEYWORDS: Record<string, string> = {
  school: "school",
  schools: "school",
  kids: "kids",
  child: "kids",
  children: "kids",
  crocs: "crocs",
  croc: "crocs",
  flops: "flip-flops",
  flopper: "flip-flops",
  flipflops: "flip-flops",
  sliders: "sliders",
  slider: "sliders",
  slides: "sliders",
  shoes: "shoes",
  shoe: "shoes",
  sneakers: "shoes",
  sneaker: "shoes",
  sandals: "sliders",
  slippers: "sliders",
  best: "bestseller",
  "best sellers": "bestseller",
  bestsellers: "bestseller",
  new: "new",
  new_arrivals: "new",
  nu: "new",
  men: "men",
  man: "men",
  male: "men",
  women: "women",
  woman: "women",
  female: "women",
  girls: "kids",
  boys: "kids",
  all: "all",
};

function searchHaystack(p: Product): string {
  return [
    p.name,
    p.type,
    p.gender,
    p.slug,
    p.colors.join(" "),
    formatColor(p.colors.join("-")),
    SEARCH_KEYWORDS[p.type.toLowerCase()] ?? "",
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
}

export function searchProducts(q: string, limit = 8, list: readonly Product[] = ALL): Product[] {
  const term = q.trim().toLowerCase();
  if (!term) return [];
  const kw = SEARCH_KEYWORDS[term] ?? SEARCH_KEYWORDS[Object.keys(SEARCH_KEYWORDS).find((k) => k.includes(term)) ?? ""] ?? null;

  const scored = list.map((p) => {
    const hay = searchHaystack(p);
    const kwHay = kw ? [p.type.toLowerCase(), p.gender.toLowerCase(), ...p.colors, SEARCH_KEYWORDS[p.type.toLowerCase()] ?? ""].join(" ").toLowerCase() : "";
    let score = hay.includes(term) ? 10 : 0;
    if (kw && kwHay.includes(kw)) score += 20;
    if (p.name.toLowerCase().includes(term)) score += 40;
    if (p.type.toLowerCase().startsWith(term)) score += 25;
    if (p.slug.toLowerCase().includes(term)) score += 15;
    if (p.colors.some((c) => c.includes(term) || term.includes(c))) score += 18;
    return { p, score };
  })
    .filter((x) => x.score >= 10)
    .sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map((x) => x.p);
}

export function relatedProducts(product: Product, limit = 4, list: readonly Product[] = ALL): Product[] {
  const scored = list.map((p) => {
    if (p.id === product.id) return { p, score: -Infinity };
    let score = 0;
    if (p.type === product.type && p.gender === product.gender) score += 100;
    if (p.type === product.type) score += 40;
    if (p.gender === product.gender) score += 20;
    const priceDelta = Math.abs(p.price - product.price);
    if (priceDelta <= 200) score += 15;
    const overlap = p.colors.filter((c) => product.colors.includes(c)).length;
    if (overlap > 0) score += 5;
    return { p, score };
  })
    .filter((x) => Number.isFinite(x.score))
    .sort((a, b) => b.score - a.score || a.p.price - b.p.price);
  return scored.slice(0, limit).map((x) => x.p);
}

/** Resolve saved id lists (wishlist / recently viewed) back to products, in order. */
export function productsByIds(ids: number[]): Product[] {
  const byId = new Map(ALL.map((p) => [p.id, p]));
  return ids.map((id) => byId.get(id)).filter((p): p is Product => Boolean(p));
}

/**
 * Availability helpers. Static catalog products have no stock model and are
 * always available; admin-managed products carry an optional `stockBySize`
 * map and respect real D1 variant inventory.
 */
export function isProductSoldOut(p: Product): boolean {
  if (!p.stockBySize) return false;
  const values = Object.values(p.stockBySize);
  return values.length === 0 || values.every((v) => v <= 0);
}

export function sizeAvailable(p: Product, size: string): boolean {
  if (!p.stockBySize) return true;
  const stock = p.stockBySize[size];
  return typeof stock === "number" && stock > 0;
}

export const allGenders: ProductGender[] = ["Men", "Women", "Kids"];

export const allTypes = [...new Set(ALL.map((p) => p.type))].sort();

export const allColors = [...new Set(ALL.flatMap((p) => p.colors))].sort();

export const allSizes = [...new Set(ALL.flatMap((p) => p.sizes))].sort(
  (a, b) => sizeNum(a) - sizeNum(b)
);

function sizeNum(s: string): number {
  return Number(s.toUpperCase().match(/\d+(?:\.\d+)?/)?.[0]) || 0;
}

export function countForType(type: string, gender?: ProductGender): number {
  return ALL.filter((p) => p.type === type && (!gender || p.gender === gender)).length;
}

export function countForGender(gender: ProductGender): number {
  // Match shop URL results for /shop?gender=… (includes type-group rules).
  const key = gender.toLowerCase() as "men" | "women" | "kids";
  return filterProducts({ gender: key }).length;
}

/* ------------------------------ Filtering ------------------------------ */

export type FilterState = {
  gender?: "men" | "women" | "kids";
  type?: string;
  q?: string;
  size?: string;
  color?: string;
  maxPrice?: number;
  badge?: "new" | "best";
  sort?: SortKey;
};

function rawTypes(gender?: "men" | "women" | "kids"): string[] | null {
  if (!gender) return null;
  const map: Record<string, string[]> = {
    men: ["Flip-flops", "Shoes", "Sliders"],
    women: ["Flip-flops", "Shoes", "Sliders"],
    kids: ["Boys School Shoes", "Crocs", "Flip-flops", "Girls School Shoes", "Shoes", "Sliders"],
  };
  return map[gender];
}

/** Type slugs that coalesce several catalog types into one browsing group. */
const TYPE_ALIASES: Record<string, string[]> = {
  "school-shoes": ["Boys School Shoes", "Girls School Shoes"],
};

export function typeMatchesFilter(typeSlug: string, productType: string): boolean {
  if (slugify(productType) === typeSlug) return true;
  return TYPE_ALIASES[typeSlug]?.some((t) => t === productType) ?? false;
}

export function filterProducts(filters: FilterState, list: readonly Product[] = ALL): Product[] {
  let result: Product[] = [...list];
  if (filters.gender) {
    const want = filters.gender === "men" ? "Men" : filters.gender === "women" ? "Women" : "Kids";
    result = result.filter((p) => p.gender === want);
  }
  if (filters.type) {
    result = result.filter((p) => typeMatchesFilter(filters.type!, p.type));
  } else if (filters.gender) {
    const types = rawTypes(filters.gender);
    if (types) result = result.filter((p) => types.includes(p.type));
  }
  if (filters.q) {
    const q = filters.q.toLowerCase();
    result = result.filter((p) => searchHaystack(p).includes(q));
  }
  if (filters.size) {
    result = result.filter((p) => p.sizes.some((s) => formatSize(s) === filters.size));
  }
  if (filters.color) {
    result = result.filter((p) => p.colors.some((c) => c === filters.color));
  }
  if (typeof filters.maxPrice === "number") {
    const cap = filters.maxPrice;
    result = result.filter((p) => p.price <= cap);
  }
  if (filters.badge === "new") result = result.filter((p) => p.isNew);
  if (filters.badge === "best") result = result.filter((p) => p.bestseller);

  switch (filters.sort) {
    case "price-asc":
      result = [...result].sort((a, b) => a.price - b.price);
      break;
    case "price-desc":
      result = [...result].sort((a, b) => b.price - a.price);
      break;
    case "latest":
      result = [...result].sort((a, b) => b.id - a.id);
      break;
    case "popular":
      result = [...result].sort((a, b) => Number(b.bestseller) - Number(a.bestseller) || b.id - a.id);
      break;
    case "featured":
    default:
      result = [...result].sort((a, b) => Number(b.bestseller) - Number(a.bestseller) || b.id - a.id);
  }
  return result;
}

/** Distinct size chips ("UK 6", "UK 8K"…) sorted small → large. */
function sizeNumber(s: string): number {
  return Number(s.toUpperCase().match(/\d+(?:\.\d+)?/)?.[0]) || 0;
}

export const allSizeOptions: string[] = [
  ...new Set(ALL.flatMap((p) => p.sizes).map((s) => formatSize(s))),
].sort((a, b) => sizeNumber(a) - sizeNumber(b) || a.localeCompare(b));

export const allColorOptions: string[] = [...new Set(ALL.flatMap((p) => p.colors))].sort();

export const PRICE_MAX = Math.ceil(Math.max(...ALL.map((p) => p.price)) / 100) * 100;