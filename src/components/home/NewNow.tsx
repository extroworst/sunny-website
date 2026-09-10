import Link from "next/link";
import { NEW_ARRIVALS, PRODUCT_COUNT } from "@/lib/products";
import { ProductCard } from "@/components/product/ProductCard";
import { ScrollRail } from "@/components/product/ScrollRail";
import { Container, SectionHeader } from "@/components/ui";
import { copy } from "@/lib/brand";

export function NewNow() {
  return (
    <section className="bg-fog py-28 sm:py-36">
      <Container>
        <SectionHeader
          eyebrow={copy.editorial.eyebrow}
          title={copy.editorial.title}
          description={copy.editorial.sub}
          action={
            <Link
              href="/shop?sort=latest"
              className="text-[11px] font-extrabold uppercase tracking-[0.26em] text-ink underline-offset-4 hover:text-sun hover:underline"
            >
              {PRODUCT_COUNT} styles → all shop
            </Link>
          }
        />
      </Container>

      <ScrollRail ariaLabel="New arrivals" className="mt-10 items-stretch gap-6 px-6 sm:px-8 lg:gap-10 lg:px-14">
        {NEW_ARRIVALS.slice(0, 8).map((p, i) => (
          <div key={p.id} className="w-[72vw] shrink-0 snap-start sm:w-[42vw] lg:w-[24vw]">
            <ProductCard product={p} priority={i < 2} />
          </div>
        ))}
        <div className="flex w-[60vw] shrink-0 snap-start items-center sm:w-[30vw] lg:w-[18vw]">
          <Link
            href="/shop?sort=latest"
            data-cursor="view"
            className="group inline-flex items-center gap-5 font-display text-3xl uppercase leading-none tracking-tight text-ink sm:text-5xl"
          >
            All new
            <span
              aria-hidden
              className="flex h-16 w-16 items-center justify-center rounded-full border border-ink/25 font-display text-3xl transition-all duration-300 group-hover:rotate-45 group-hover:border-transparent group-hover:bg-sun group-hover:text-white"
            >
              →
            </span>
          </Link>
        </div>
      </ScrollRail>
    </section>
  );
}