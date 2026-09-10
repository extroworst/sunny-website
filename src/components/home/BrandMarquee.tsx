import { Marquee } from "@/components/ui";
import { copy } from "@/lib/brand";

export function BrandMarquee() {
  return (
    <section className="overflow-hidden border-y border-fog/10 bg-ink py-[18px] text-fog">
      <Marquee
        items={copy.marquee.map((m, i) => (
          <span key={i} className="font-display text-2xl uppercase leading-none tracking-tight text-fog/90 sm:text-3xl">
            {m}
          </span>
        ))}
      />
    </section>
  );
}