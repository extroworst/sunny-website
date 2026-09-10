import type { Metadata } from "next";
import Image from "next/image";
import { Container, Eyebrow, Btn } from "@/components/ui";
import { Reveal } from "@/components/Reveal";
import { about } from "@/lib/brand";

export const metadata: Metadata = {
  title: "About Sunny Footwear",
  description:
    "A footwear manufacturer in the foothills of Himachal Pradesh — eco-friendly processes, acupressure-infused rubber and rigorous testing in every pair.",
};

export default function AboutPage() {
  return (
    <>
      {/* Intro */}
      <section className="bg-paper pb-16 pt-28 lg:pb-20 lg:pt-36">
        <Container>
          <Reveal>
            <Eyebrow>About us</Eyebrow>
            <h1 className="mt-6 max-w-4xl font-display text-[clamp(2.8rem,8vw,8rem)] uppercase leading-[0.86] tracking-[-0.02em] text-ink">
              {about.headline}
            </h1>
            <p className="mt-9 max-w-2xl text-lg leading-relaxed text-ink-soft">{about.intro}</p>
            <p className="mt-5 max-w-2xl text-lg leading-relaxed text-ink-soft">{about.mission}</p>
          </Reveal>
        </Container>
      </section>

      {/* Editorial image band */}
      <section className="bg-paper pb-20 lg:pb-28">
        <Container>
          <Reveal>
            <div className="grid grid-cols-5 gap-4 sm:gap-6">
              <div className="col-span-3 relative aspect-[4/3] overflow-hidden border border-line bg-fog lg:mt-16">
                <Image
                  src="/campaign/shoe-rewind.jpg"
                  alt="Sunny Footwear product campaign"
                  fill
                  sizes="(max-width: 1024px) 60vw, 55vw"
                  className="object-cover"
                />
              </div>
              <div className="col-span-2 relative aspect-[4/5] overflow-hidden border border-line bg-fog lg:mt-32">
                <Image
                  src="/campaign/shoe-primrose.jpg"
                  alt="Sunny Footwear colourways"
                  fill
                  sizes="(max-width: 1024px) 40vw, 35vw"
                  className="object-cover"
                />
              </div>
            </div>
          </Reveal>
        </Container>
      </section>

      {/* Four pillars */}
      <section className="border-t border-line bg-paper py-20 lg:py-28">
        <Container>
          <Reveal>
            <Eyebrow>What we stand for</Eyebrow>
            <h2 className="mt-5 max-w-3xl font-display text-[clamp(2.4rem,5vw,4.6rem)] uppercase leading-[0.9] tracking-[-0.01em] text-ink">
              The principles behind every pair.
            </h2>
          </Reveal>
          <div className="mt-14 grid gap-px overflow-hidden border border-line-strong bg-line sm:grid-cols-2">
            {about.points.map((p, i) => (
              <Reveal key={p.title} delay={i * 0.06} className="h-full">
                <div className="flex h-full flex-col bg-fog p-8 lg:p-10">
                  <span className="font-display text-lg text-sun">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <h3 className="mt-4 font-display text-2xl uppercase leading-tight tracking-tight text-ink">{p.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-ink-soft">{p.body}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      {/* Numbers */}
      <section className="bg-ink py-20 text-paper lg:py-24">
        <Container>
          <div className="grid gap-10 sm:grid-cols-3">
            {[
              { n: "2", label: "Manufacturing units in Himachal" },
              { n: "50,000+", label: "Pairs produced every day" },
              { n: "1,000+", label: "Tests behind every shipped pair — batch, random & tactical-wear" },
            ].map((s, i) => (
              <Reveal key={s.label} delay={i * 0.08}>
                <div className="flex flex-col border-t border-paper/20 pt-6">
                  <span className="font-display text-6xl font-extrabold tracking-[-0.03em] text-accent">{s.n}</span>
                  <span className="mt-3 text-sm leading-relaxed text-paper/60">{s.label}</span>
                </div>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      {/* CTA */}
      <section className="bg-fog py-20 lg:py-24">
        <Container>
          <Reveal className="text-center">
            <h2 className="font-display text-[clamp(2rem,5vw,4.5rem)] uppercase leading-[0.9] tracking-[-0.01em] text-ink">
              Feet that feel good, every day<span className="text-sun">.</span>
            </h2>
            <p className="mx-auto mt-4 max-w-md text-[15px] text-muted">Explore the range and find your everyday pair.</p>
            <div className="mt-8 flex flex-wrap justify-center gap-4">
              <Btn href="/shop" variant="dark" size="lg" arrow>Shop the collection</Btn>
              <Btn href="/contact" variant="outline" size="lg">Talk to us</Btn>
            </div>
          </Reveal>
        </Container>
      </section>
    </>
  );
}