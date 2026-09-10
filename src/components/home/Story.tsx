import Image from "next/image";
import Link from "next/link";
import { Container, Eyebrow, Btn } from "@/components/ui";
import { Magnetic } from "@/components/Magnetic";
import { Reveal } from "@/components/Reveal";
import { copy } from "@/lib/brand";

const STATS = [
  { n: "2", label: "Manufacturing units in Himachal" },
  { n: "50K+", label: "Pairs produced every day" },
  { n: "3", label: "Testing stages — batch, random, tactical" },
];

export function Story() {
  return (
    <section className="bg-paper py-28 sm:py-36">
      <Container>
        <div className="grid gap-14 lg:grid-cols-2 lg:items-center lg:gap-20">
          <div>
            <Reveal>
              <Eyebrow>{copy.story.eyebrow}</Eyebrow>
              <h2 className="mt-6 font-display text-[clamp(2.8rem,6.5vw,5.6rem)] uppercase leading-[0.9] tracking-[-0.01em] text-ink">
                {copy.story.title}
              </h2>
              <p className="mt-7 max-w-lg text-[15px] leading-relaxed text-ink-soft">{copy.story.body}</p>

              <dl className="mt-12 space-y-5 border-t border-line pt-8">
                {STATS.map((s) => (
                  <div key={s.label} className="flex items-baseline gap-6">
                    <dt className="sr-only">{s.label}</dt>
                    <dd className="font-display text-5xl tracking-tight text-sun">{s.n}</dd>
                    <dd className="text-[12px] font-bold uppercase tracking-[0.18em] text-ink-soft">
                      {s.label}
                    </dd>
                  </div>
                ))}
              </dl>

              <div className="mt-10">
                <Magnetic>
                  <Btn href="/about" variant="dark" arrow>
                    Our full story
                  </Btn>
                </Magnetic>
              </div>
            </Reveal>
          </div>

          <div className="grid grid-cols-12 grid-rows-2 gap-4 sm:gap-6">
            <Reveal className="col-span-7 row-span-2" y={32}>
              <div className="relative h-full min-h-[320px] overflow-hidden">
                <Image
                  src="/campaign/shoe-primrose.jpg"
                  alt="Sunny sandal in primrose"
                  fill
                  sizes="(max-width: 1024px) 60vw, 34vw"
                  className="object-cover transition-transform duration-700 hover:scale-105"
                />
              </div>
            </Reveal>
            <Reveal className="col-span-5" y={32} delay={0.12}>
              <div className="relative aspect-square overflow-hidden">
                <Image
                  src="/campaign/shoe-bumblebee.jpg"
                  alt="Sunny product details"
                  fill
                  sizes="(max-width: 1024px) 40vw, 24vw"
                  className="object-cover transition-transform duration-700 hover:scale-105"
                />
              </div>
            </Reveal>
            <Reveal className="col-span-5" y={32} delay={0.2}>
              <div className="relative aspect-square overflow-hidden bg-ink">
                <span className="absolute inset-0 flex items-center justify-center p-4">
                  <span className="text-center font-display text-3xl uppercase leading-none tracking-tight text-fog/60">
                    Talk to the team
                  </span>
                </span>
                <Link href="/contact" className="absolute inset-0" aria-label="Contact Sunny" />
              </div>
            </Reveal>
          </div>
        </div>
      </Container>
    </section>
  );
}