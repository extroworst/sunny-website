const inrFmt = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

const inrMrpFmt = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function formatINR(amount: number): string {
  return inrFmt.format(amount);
}

export function formatMrp(amount: number): string {
  return inrMrpFmt.format(amount);
}

/**
 * Central size normalizer.
 *
 * The source catalog stores sizes in many inconsistent shapes, e.g.
 *   "11UK_ K", "12UK_ K", "1_UK", "2 UK", "6 UK", "8UK_ K", "10UK_ K".
 *
 * We tokenize into `UK <number>[K]` — a trailing `K` marks a genuine child
 * ("kids") size that arrived from the source "KIDS" marker. Adult UK sizes
 * (e.g. Men "6 UK" -> "UK 6") never gain the marker.
 */
export function formatSize(size: string | undefined | null): string {
  if (!size) return "One size";
  const trimmed = size.trim();
  if (/^one\s*size$/i.test(trimmed)) return "One size";

  const s = trimmed.toUpperCase();
  // A genuine "kids" size has its K tokenised (separated by space/underscore),
  // e.g. "8 UK K", "8UK_ K", "10UK_ K". Adult "6 UK" / "12_UK" keep K inside "UK".
  const isKids = /KID/i.test(s) || /(?:^|\s|_)[K]\s*$/.test(s);
  const num = s.match(/\d+(?:\.\d+)?/)?.[0];

  if (num) return `UK ${num}${isKids ? "K" : ""}`;
  return s.replace(/_/g, " ").replace(/\s+/g, " ").trim();
}

/** Humanize a raw color slug: "white-pink" -> "White · Pink", "offwhite" -> "Off-white". */
const COLOR_OVERRIDES: Record<string, string> = {
  offwhite: "Off-white",
  mehandi: "Mehandi",
  skyblue: "Sky blue",
  navyblue: "Navy blue",
  mouse: "Mouse",
  multi: "Multi",
  royalblue: "Royal blue",
};

export function formatColor(color: string | undefined | null): string {
  if (!color) return "";
  return color
    .split("-")
    .map((part) => {
      const key = part.toLowerCase();
      if (COLOR_OVERRIDES[key]) return COLOR_OVERRIDES[key];
      return part.charAt(0).toUpperCase() + part.slice(1);
    })
    .join(" · ");
}

/** Normalize arbitrary labels/type names into tidy display text. */
export function humanize(s: string | undefined | null): string {
  if (!s) return "";
  return s
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .split(" ")
    .map((w) => (w.length > 2 ? w.charAt(0).toUpperCase() + w.slice(1) : w === "uk" ? "UK" : w))
    .join(" ");
}

/** "UK 6 – UK 10" range from a raw size list (sorted numerically). */
function sizeNumber(size: string): number {
  return Number(size.toUpperCase().match(/\d+(?:\.\d+)?/)?.[0]) || 0;
}

export function formatSizeList(sizes: string[] | undefined | null): string {
  if (!sizes || sizes.length === 0) return "One size";
  const sorted = [...sizes].sort((a, b) => sizeNumber(a) - sizeNumber(b) || a.localeCompare(b));
  const first = formatSize(sorted[0]);
  const last = formatSize(sorted[sorted.length - 1]);
  return first === last ? first : `${first} – ${last}`;
}

/** Per-unit discount % between an MRP and a sale price (0 if none). */
export function discountPct(mrp: number, sale: number): number {
  if (!(mrp > 0) || !(sale > 0) || sale >= mrp) return 0;
  return Math.round(((mrp - sale) / mrp) * 100);
}