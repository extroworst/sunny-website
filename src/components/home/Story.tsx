import Image from "next/image";
import Link from "next/link";
import { Container } from "@/components/ui";

export function Story() {
  return (
    <section className="bg-fog py-10 sm:py-16 lg:py-24">
      <Container>
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="relative aspect-[4/5] overflow-hidden bg-stage lg:col-span-7 lg:aspect-[16/11]">
            <Image
              src="/campaign/campaign-bloom.jpg"
              alt="Sunny Footwear — made in India"
              fill
              sizes="(max-width: 1024px) 100vw, 58vw"
              className="object-cover"
            />
          </div>

          <div className="lg:col-span-5">
            <p className="text-[10px] font-bold uppercase tracking-[0.28em] text-ink-soft">
              Made in India
            </p>
            <h2 className="mt-4 font-sans text-[clamp(2rem,4.5vw,3.2rem)] font-extrabold uppercase leading-[0.95] tracking-[-0.03em] text-ink">
              Designed, made
              <br />
              & finished here.
            </h2>
            <p className="mt-5 max-w-sm text-[14px] leading-relaxed text-ink-soft">
              From the foothills of Himachal Pradesh — two units crafting footwear for men, women and kids.
            </p>
            <Link
              href="/about"
              className="mt-8 inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.22em] text-ink transition-colors hover:text-sun"
            >
              Our story <span aria-hidden>→</span>
            </Link>
          </div>
        </div>
      </Container>
    </section>
  );
}
