import type { Metadata } from "next";
import { Suspense } from "react";
import { ShopClient } from "@/components/shop/ShopClient";
import { getStorefrontCatalog } from "@/lib/server/catalog";

export const metadata: Metadata = {
  title: "Shop All Products",
  description:
    "Browse the full Sunny Footwear collection — sliders, flip-flops, sneakers, sandals and school shoes for men, women and kids.",
};

// The shop reflects the live catalog (static seed + admin-managed D1 products).
// It must be rendered per-request so admin edits appear without a rebuild.
export const dynamic = "force-dynamic";

export default async function ShopPage() {
  const catalog = await getStorefrontCatalog();
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-fog px-6 pt-32 sm:px-8 lg:px-14">
          <p className="flex items-center gap-3 text-[10px] font-extrabold uppercase tracking-[0.3em] text-ink-soft">
            <span className="h-px w-8 animate-pulse bg-sun" aria-hidden />
          </p>
          <h1 className="mt-4 font-display text-[clamp(2.6rem,7vw,7rem)] uppercase leading-[0.85] tracking-[-0.02em] text-ink">
            Loading the collection
          </h1>
        </div>
      }
    >
      <ShopClient products={catalog} total={catalog.length} />
    </Suspense>
  );
}