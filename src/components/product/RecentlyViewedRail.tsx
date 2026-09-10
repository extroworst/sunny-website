"use client";

import { useStore } from "@/lib/cart";
import { productsByIds } from "@/lib/products";
import { ProductRail } from "@/components/product/ProductRail";
import { Container, Eyebrow } from "@/components/ui";

export function RecentlyViewedRail({ excludeId }: { excludeId: number }) {
  const recentlyViewed = useStore((s) => s.recentlyViewed);
  const items = productsByIds(recentlyViewed.slice(0, 8)).filter((p) => p.id !== excludeId).slice(0, 6);

  if (items.length === 0) return null;

  return (
    <section className="border-t border-line bg-paper py-20 lg:py-24">
      <Container>
        <Eyebrow>Keep exploring</Eyebrow>
        <h2 className="mt-4 font-display text-3xl font-bold uppercase leading-[0.95] tracking-[-0.02em] text-ink sm:text-4xl lg:text-5xl">
          Recently viewed
        </h2>
      </Container>
      <div className="mt-10">
        <ProductRail products={items} />
      </div>
    </section>
  );
}