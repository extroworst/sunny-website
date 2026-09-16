import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const src = path.join(__dirname, "products-enriched.json");
const outPath = path.join(__dirname, "..", "src", "lib", "data.gen.ts");

const data = JSON.parse(fs.readFileSync(src, "utf8"));

const SIZE_FMT = (size) => {
  let s = size.replace(/\s/g, "").replace(/_+$/, "");
  const kids = /KIDS/i.test(s);
  s = s.replace(/KIDS/i, "");
  s = s.replace(/^(\d+)UK$/i, "$1 UK");
  s = s.replace(/^(\d)_(\d)$/, "$1-6");
  s = s.replace(/\s+/g, " ").trim();
  return kids ? `${s} K` : s;
};

const TYPE_DESCRIPTION = {
  "Flip-flops":
    "Lightweight everyday comfort — a cushioned step, breathable fit and durable outsole made for every season.",
  Sliders:
    "Easy slip-on comfort. Cushioned, breathable and built for the long, relaxed days in between.",
  Shoes:
    "Everyday style with a cushioned, breathable feel and a durable outsole that keeps up.",
  Crocs:
    "Classic, easy-wear comfort — lightweight and breathable for all-day wear.",
  "Boys School Shoes":
    "School-day ready. A durable outsole and cushioned comfort built to go the distance.",
  "Girls School Shoes":
    "School-day ready. A durable outsole and cushioned comfort built to go the distance.",
};

// Real "latest products" shown on sunnyfootwear.in homepage (newest stock)
const NEW_IDS = [163, 162, 161, 160, 158, 153, 133, 127, 122, 119, 115];
// Editorial pick of strong, real products across genders & types
const BESTSELLER_IDS = [153, 158, 163, 96, 97, 111, 127, 94];

const products = data
  .map((p) => {
    const images = (p.images || []).map((img) => {
      const base = `/${p.id}/${path.basename(img)}`;
      return `/products${base}`;
    });
    const primary = images[0] || null;
    const typeDesc =
      typeof p.description === "string" && p.description && !p.description.toLowerCase().includes("slipper")
        ? p.description
        : TYPE_DESCRIPTION[p.type] || TYPE_DESCRIPTION.Shoes;
    return {
      id: p.id,
      slug: p.slug,
      name: p.name,
      price: p.price,
      gender: p.gender,
      type: p.type,
      colors: (p.colors || []).slice(0, 6),
      sizes: (p.sizes || []).map(SIZE_FMT),
      description: typeDesc,
      images,
      image: primary,
      hoverImage: images[1] || primary,
      badge: NEW_IDS.includes(p.id) ? (BESTSELLER_IDS.includes(p.id) ? "Best" : "New") : undefined,
      isNew: NEW_IDS.includes(p.id),
      bestseller: BESTSELLER_IDS.includes(p.id),
    };
  })
  .sort((a, b) => b.id - a.id);

const header = `// GENERATED FILE — do not edit by hand.
// Regenerate with: node scripts/generate-data.mjs
// Source: scripts/products-enriched.json (extracted from sunnyfootwear.in real catalog).

export type ProductGender = "Men" | "Women" | "Kids";

export type Product = {
  id: number;
  slug: string;
  name: string;
  price: number;
  mrp?: number;
  gender: ProductGender;
  type: string;
  colors: string[];
  sizes: string[];
  description: string;
  images: string[];
  image: string;
  hoverImage: string;
  badge?: "New" | "Best";
  isNew: boolean;
  bestseller: boolean;
  /**
   * Per-size stock for admin-managed (D1) products. Keyed by the raw size
   * string used in `sizes`. Absent on static catalog products, which are
   * treated as always in stock. A zero value means that specific size is
   * sold out; when every size is zero (or the map is empty) the product is
   * OUT OF STOCK.
   */
  stockBySize?: Record<string, number>;
};

export const products: Product[] = ${JSON.stringify(products, null, 2)};

export const productCategories = [
  {
    gender: "Men" as const,
    types: ["Flip-flops", "Shoes", "Sliders"],
  },
  {
    gender: "Women" as const,
    types: ["Flip-flops", "Shoes", "Sliders"],
  },
  {
    gender: "Kids" as const,
    types: ["Boys School Shoes", "Crocs", "Flip-flops", "Girls School Shoes", "Shoes", "Sliders"],
  },
];
`;

fs.writeFileSync(outPath, header, "utf8");
console.log("wrote", outPath, "products:", products.length);