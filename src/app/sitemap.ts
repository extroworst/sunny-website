import type { MetadataRoute } from "next";
import { ALL as staticProducts } from "@/lib/products";
import { getStorefrontCatalog } from "@/lib/server/catalog";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = "https://sunnyfootwear.in";

  const staticPages: MetadataRoute.Sitemap = [
    { url: base, changeFrequency: "weekly", priority: 1 },
    { url: `${base}/shop`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${base}/about`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${base}/contact`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${base}/shipping`, changeFrequency: "monthly", priority: 0.3 },
    { url: `${base}/returns`, changeFrequency: "monthly", priority: 0.3 },
    { url: `${base}/faq`, changeFrequency: "monthly", priority: 0.3 },
  ];

  // Live catalog (active products only) so published products appear and
  // archived/draft products disappear. Falls back to the static seed when
  // D1 is unavailable (e.g. during `next build` without a DB binding).
  let slugs: string[];
  try {
    const catalog = await getStorefrontCatalog();
    slugs = catalog.map((p) => p.slug);
  } catch {
    slugs = staticProducts.map((p) => p.slug);
  }

  const productPages: MetadataRoute.Sitemap = slugs.map((slug) => ({
    url: `${base}/product/${slug}`,
    lastModified: new Date(),
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  return [...staticPages, ...productPages];
}
