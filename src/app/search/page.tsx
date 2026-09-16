import type { Metadata } from "next";
import { SearchClient } from "@/components/search/SearchClient";
import { getStorefrontCatalog } from "@/lib/server/catalog";
import { searchProducts } from "@/lib/products";

export const metadata: Metadata = {
  title: "Search — Sunny Footwear",
  description: "Search the full Sunny Footwear collection.",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const params = await searchParams;
  const q = (params.q ?? "").trim();
  const catalog = await getStorefrontCatalog();
  const results = q ? searchProducts(q, 60, catalog) : [];
  const popular = catalog.filter((p) => p.bestseller);
  return (
    <div className="min-h-screen bg-fog pb-24 pt-28 lg:pt-36">
      <div className="mx-auto w-full max-w-[1500px] px-6 sm:px-8 lg:px-14">
        <SearchClient initialQuery={q} initialResults={results} popular={popular} />
      </div>
    </div>
  );
}