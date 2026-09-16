import Image from "next/image";
import Link from "next/link";
import { getProductById } from "@/lib/products";
import { Container } from "@/components/ui";

const TILES = [
  {
    label: "Men",
    href: "/shop?gender=men",
    productId: 153,
    fallback: "/campaign/shoe-rewind.jpg",
  },
  {
    label: "Women",
    href: "/shop?gender=women",
    productId: 158,
    fallback: "/campaign/shoe-primrose.jpg",
  },
  {
    label: "Kids",
    href: "/shop?gender=kids",
    productId: 163,
    fallback: "/campaign/shoe-madagascar.jpg",
  },
] as const;

export function Categories() {
  return (
    <section className="bg-fog py-10 sm:py-16 lg:py-24">
      <Container>
        <p className="text-[10px] font-bold uppercase tracking-[0.28em] text-ink-soft">
          Shop by category
        </p>

        <div className="mt-6 flex min-w-0 snap-x snap-mandatory gap-3 overflow-x-auto pb-1 no-scrollbar sm:mt-8 sm:grid sm:grid-cols-3 sm:gap-5 sm:overflow-visible lg:gap-6">
          {TILES.map((t) => {
            const product = getProductById(t.productId);
            const src = product?.image ?? t.fallback;
            return (
              <Link
                key={t.label}
                href={t.href}
                className="group relative flex aspect-[4/5] w-[72vw] max-w-[320px] shrink-0 snap-center flex-col justify-end overflow-hidden rounded-sm bg-stage sm:w-auto sm:max-w-none"
              >
                <Image
                  src={src}
                  alt=""
                  fill
                  sizes="(max-width: 640px) 72vw, 33vw"
                  className="object-contain p-[14%] transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                />
                <div
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/50 via-transparent to-transparent"
                  aria-hidden
                />
                <div className="relative z-[1] flex items-center justify-between p-5 sm:p-6">
                  <span className="text-[15px] font-extrabold uppercase tracking-[0.18em] text-fog">
                    {t.label}
                  </span>
                  <span
                    aria-hidden
                    className="text-[15px] font-bold text-fog transition-transform duration-300 group-hover:translate-x-1"
                  >
                    →
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
