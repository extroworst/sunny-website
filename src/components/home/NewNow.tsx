import Link from "next/link";
import type { Product } from "@/lib/data.gen";
import { ProductCard } from "@/components/product/ProductCard";
import { ScrollRail } from "@/components/product/ScrollRail";
import { RAIL_CTA, RAIL_ITEM } from "@/components/product/density";
import { Container, SectionHeader, TextLink } from "@/components/ui";

export function NewNow({
  products,
  totalCount = products.length,
}: {
  products: Product[];
  totalCount?: number;
}) {
  const fresh = products
    .filter((p) => p.isNew)
    .sort((a, b) => (b.priority ?? 0) - (a.priority ?? 0) || b.id - a.id)
    .slice(0, 8);

  return (
    <section className="bg-paper py-10 sm:py-16 lg:py-24">
      <Container>
        <SectionHeader
          eyebrow="Fresh pairs"
          title="New this week."
          description="New silhouettes, ready to move."
          action={
            <TextLink href="/shop?sort=latest">
              {totalCount} styles — all shop
            </TextLink>
          }
        />
      </Container>

      <ScrollRail ariaLabel="New arrivals" className="mt-8 sm:mt-10">
        {fresh.map((p, i) => (
          <div key={p.id} className={RAIL_ITEM}>
            <ProductCard product={p} priority={i < 2} />
          </div>
        ))}
        {fresh.length === 0 ? (
          <p className={`${RAIL_ITEM} flex h-40 items-center px-5 text-sm text-ink-soft`}>
            Fresh drops landing soon.
          </p>
        ) : null}
        <div className={RAIL_CTA}>
          <Link
            href="/shop?sort=latest"
            className="group inline-flex items-center gap-3 text-[13px] font-extrabold uppercase tracking-[0.18em] text-ink"
          >
            All new
            <span
              aria-hidden
              className="flex h-11 w-11 items-center justify-center rounded-full border border-ink/20 transition-all duration-300 group-hover:border-transparent group-hover:bg-sun group-hover:text-white"
            >
              →
            </span>
          </Link>
        </div>
      </ScrollRail>
    </section>
  );
}
