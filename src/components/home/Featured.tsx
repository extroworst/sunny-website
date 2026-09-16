import Link from "next/link";
import type { Product } from "@/lib/data.gen";
import { ProductCard } from "@/components/product/ProductCard";
import { PRODUCT_GRID, PRODUCT_GRID_BLEED } from "@/components/product/density";
import { Container, TextLink } from "@/components/ui";
import { cn } from "@/lib/cn";

export function Featured({ products }: { products: Product[] }) {
  const featured = products
    .filter((p) => p.featured)
    .sort((a, b) => (b.priority ?? 0) - (a.priority ?? 0) || b.id - a.id)
    .slice(0, 8);
  const fallback =
    featured.length > 0
      ? featured
      : [...products]
          .sort(
            (a, b) =>
              (b.priority ?? 0) - (a.priority ?? 0) ||
              Number(b.bestseller) - Number(a.bestseller) ||
              b.id - a.id,
          )
          .slice(0, 8);
  const shown = (featured.length > 0 ? featured : fallback).slice(0, 8);

  return (
    <section className="bg-paper py-10 sm:py-16 lg:py-24">
      <Container>
        <div className="flex items-end justify-between gap-6">
          <h2 className="font-sans text-[clamp(1.75rem,4vw,2.75rem)] font-extrabold uppercase tracking-[-0.03em] text-ink">
            Featured
          </h2>
          <TextLink href="/shop">View all</TextLink>
        </div>

        <div className={cn(PRODUCT_GRID_BLEED, "mt-8")}>
          <div className={PRODUCT_GRID}>
            {shown.map((p, i) => (
              <div key={p.id} className="min-w-0 bg-paper pb-1">
                <ProductCard product={p} priority={i < 4} />
              </div>
            ))}
          </div>
        </div>

        <div className="mt-8 flex justify-center sm:hidden">
          <Link
            href="/shop"
            className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.22em] text-ink"
          >
            View all <span aria-hidden>→</span>
          </Link>
        </div>
      </Container>
    </section>
  );
}
