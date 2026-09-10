import Link from "next/link";
import { BESTSELLERS } from "@/lib/products";
import { ProductCard } from "@/components/product/ProductCard";
import { ScrollRail } from "@/components/product/ScrollRail";
import { Container, SectionHeader } from "@/components/ui";

export function Bestsellers() {
  return (
    <section className="bg-paper py-28 sm:py-36">
      <Container>
        <SectionHeader
          eyebrow="Most loved"
          title="Bestsellers."
          description="The pairs the Sunny community reaches for again and again."
          action={
            <Link
              href="/shop?group=bestsellers"
              className="text-[11px] font-extrabold uppercase tracking-[0.26em] text-ink underline-offset-4 hover:text-sun hover:underline"
            >
              All bestsellers →
            </Link>
          }
        />
      </Container>

      <ScrollRail ariaLabel="Bestsellers" className="mt-10 items-stretch gap-6 px-6 sm:px-8 lg:gap-10 lg:px-14">
        {BESTSELLERS.slice(0, 8).map((p, i) => (
          <div key={p.id} className="w-[72vw] shrink-0 snap-start sm:w-[42vw] lg:w-[24vw]">
            <ProductCard product={p} priority={i < 2} />
          </div>
        ))}
        <div className="flex w-[60vw] shrink-0 snap-start items-center sm:w-[30vw] lg:w-[18vw]">
          <Link
            href="/shop?group=bestsellers"
            data-cursor="view"
            className="group inline-flex items-center gap-5 font-display text-3xl uppercase leading-none tracking-tight text-ink sm:text-5xl"
          >
            Shop the best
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