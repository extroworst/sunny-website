import Image from "next/image";
import { Container, SectionHeader } from "@/components/ui";
import { Reveal } from "@/components/Reveal";
import { brand, copy } from "@/lib/brand";
import { getProductById } from "@/lib/products";
import { SocialIcon } from "@/components/SocialIcon";

const TILES = [
  { img: getProductById(153)?.image ?? "/campaign/shoe-rewind.jpg", tag: "Nu-01 · Men" },
  { img: "/campaign/shoe-madagascar.jpg", tag: "In production" },
  { img: getProductById(158)?.image ?? "", tag: "Nul-02 · Women" },
  { img: "/campaign/shoe-rewind.jpg", tag: "Rewind edit" },
];

function instagramHandle(url: string) {
  const segs = url.split("/").filter(Boolean);
  const last = segs[segs.length - 1] ?? "";
  return `@${last.replace(/\/+$/, "")}`;
}

export function SocialStrip() {
  return (
    <section className="bg-fog py-28 sm:py-36">
      <Container>
        <SectionHeader
          eyebrow={copy.social.eyebrow}
          title={copy.social.title}
          align="center"
          className="items-center"
          action={
            <a
              href={brand.social.instagram}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-flex max-w-full items-center gap-3 rounded-full border border-ink/25 px-7 py-3.5 text-[11px] font-extrabold uppercase tracking-[0.24em] text-ink transition-colors hover:border-sun hover:bg-sun hover:text-white sm:mt-8"
            >
              <SocialIcon name="instagram" className="h-4 w-4 shrink-0" />
              <span className="truncate min-w-0">{instagramHandle(brand.social.instagram)}</span>
            </a>
          }
        />
      </Container>

      <Container className="mt-12">
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-6">
          {TILES.map((t, i) =>
            t.img ? (
              <Reveal key={i} delay={i * 0.08} y={28}>
                <a
                  href={brand.social.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-cursor="view"
                  className="group relative block aspect-square overflow-hidden"
                >
                  <Image
                    src={t.img}
                    alt={t.tag}
                    fill
                    sizes="(max-width: 640px) 50vw, 24vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 flex items-end justify-between bg-gradient-to-t from-night/60 via-transparent to-transparent p-4 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                    <span className="text-[9px] font-extrabold uppercase tracking-[0.26em] text-fog">
                      {t.tag}
                    </span>
                    <SocialIcon name="instagram" className="h-4 w-4 text-fog" />
                  </div>
                </a>
              </Reveal>
            ) : null
          )}
        </div>
      </Container>
    </section>
  );
}