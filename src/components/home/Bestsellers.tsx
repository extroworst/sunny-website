import Link from "next/link";
import type { Product } from "@/lib/data.gen";
import { ProductCard } from "@/components/product/ProductCard";
import { ScrollRail } from "@/components/product/ScrollRail";
import { RAIL_CTA, RAIL_ITEM } from "@/components/product/density";
import { Container, SectionHeader, TextLink } from "@/components/ui";

export function Bestsellers({ products }: { products: Product[] }) {
  const loved = products
    .filter((p) => p.bestseller)
    .sort((a, b) => (b.priority ?? 0) - (a.priority ?? 0) || b.id - a.id)
    .slice(0, 8);

  return (
    <section className="bg-fog py-10 sm:py-16 lg:py-24">
      <Container>
        <SectionHeader
          eyebrow="Most loved"
          title="Bestsellers."
          description="The pairs everyone keeps coming back to."
          action={<TextLink href="/shop?group=bestsellers">All bestsellers</TextLink>}
        />
      </Container>

      <ScrollRail ariaLabel="Bestsellers" className="mt-8 sm:mt-10">
        {loved.map((p, i) => (
          <div key={p.id} className={RAIL_ITEM}>
            <ProductCard product={p} priority={i < 2} />
          </div>
        ))}
        {loved.length === 0 ? (
          <p className={`${RAIL_ITEM} flex h-40 items-center px-5 text-sm text-ink-soft`}>
            Bestsellers are on the way.
          </p>
        ) : null}
        <div className={RAIL_CTA}>
          <Link
            href="/shop?group=bestsellers"
            className="group inline-flex items-center gap-3 text-[13px] font-extrabold uppercase tracking-[0.18em] text-ink"
          >
            Shop the best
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
