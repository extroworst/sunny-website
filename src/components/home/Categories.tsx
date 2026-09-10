import Image from "next/image";
import Link from "next/link";
import { getProductById } from "@/lib/products";
import { Container, SectionHeader } from "@/components/ui";
import { copy } from "@/lib/brand";

const IMGS = { Men: 153, Women: 158, Kids: 163 };

export function Categories() {
  const tiles = [
    { gender: "Men", href: "/shop?gender=men", tag: "Sliders · Flip-flops · Shoes" },
    { gender: "Women", href: "/shop?gender=women", tag: "Sliders · Flip-flops · Shoes" },
    { gender: "Kids", href: "/shop?gender=kids", tag: "School shoes · Crocs · More" },
  ];

  return (
    <section className="bg-paper py-28 sm:py-36">
      <Container>
        <SectionHeader eyebrow={copy.categories.eyebrow} title={copy.categories.title} />

        <div className="mt-14 flex flex-col divide-y divide-line-strong">
          {tiles.map((t, i) => {
            const hero = getProductById(IMGS[t.gender as keyof typeof IMGS]);
            return (
              <Link
                key={t.gender}
                href={t.href}
                data-cursor="explore"
                className="group relative flex items-center justify-between py-6 sm:py-8"
              >
                <div className="flex items-baseline gap-5 sm:gap-8">
                  <span className="font-display text-2xl text-ink/25 transition-colors duration-300 group-hover:text-sun sm:text-3xl">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <h3 className="font-display text-[clamp(3.4rem,10vw,10rem)] uppercase leading-[0.85] tracking-[-0.02em] text-ink transition-transform duration-500 group-hover:-translate-x-2 group-hover:text-sun">
                    {t.gender}
                  </h3>
                </div>

                <div className="hidden items-center gap-6 sm:flex">
                  <span className="text-[11px] font-extrabold uppercase tracking-[0.28em] text-ink-soft">
                    {t.tag}
                  </span>
                  <span
                    aria-hidden
                    className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-ink/25 font-display text-2xl text-ink transition-all duration-300 group-hover:rotate-45 group-hover:border-transparent group-hover:bg-sun group-hover:text-white"
                  >
                    →
                  </span>
                </div>

                {hero ? (
                  <div
                    aria-hidden
                    className="pointer-events-none absolute right-[8%] top-1/2 z-10 -translate-y-1/2 opacity-0 transition-all duration-300 ease-out group-hover:translate-y-[-55%] group-hover:opacity-100"
                  >
                    <Image
                      src={hero.image}
                      alt=""
                      width={1200}
                      height={600}
                      sizes="36vw"
                      className="blend-stage w-[36vw] max-w-[520px] object-contain"
                    />
                  </div>
                ) : null}
              </Link>
            );
          })}
        </div>
      </Container>
    </section>
  );
}