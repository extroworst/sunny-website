import { Container } from "@/components/ui";

const PROMISES = [
  {
    n: "01",
    title: "Eco-friendly & organic",
    body: "Responsible materials and cleaner processes from the factory floor.",
  },
  {
    n: "02",
    title: "Acupressure rubber",
    body: "Comfort tech built into every sole for everyday wellness.",
  },
  {
    n: "03",
    title: "Tested three ways",
    body: "Batch, random and tactical-wear checks on every run.",
  },
] as const;

export function Manifesto() {
  return (
    <section className="grain bg-night py-14 text-fog sm:py-20 lg:py-28">
      <Container>
        <div className="max-w-2xl">
          <div className="flex items-center gap-3">
            <span className="h-px w-8 bg-sun" aria-hidden />
            <p className="text-[10px] font-bold uppercase tracking-[0.28em] text-fog/50">
              The sunny promise
            </p>
          </div>
          <h2 className="mt-6 font-sans text-[clamp(2.8rem,8vw,5.5rem)] font-extrabold uppercase leading-[0.9] tracking-[-0.04em] text-fog">
            Happy feet.
          </h2>
          <p className="mt-5 max-w-md text-[15px] leading-relaxed text-fog/55">
            Comfort-focused footwear, made with thoughtful materials and tested for everyday movement.
          </p>
        </div>

        <div className="mt-14 grid gap-4 sm:grid-cols-3 sm:gap-5">
          {PROMISES.map((p) => (
            <article
              key={p.n}
              className="border border-fog/12 bg-night-soft/40 px-6 py-7 sm:px-7 sm:py-8"
            >
              <span className="text-[12px] font-bold tracking-[0.2em] text-sun">{p.n}</span>
              <h3 className="mt-5 text-[15px] font-extrabold uppercase leading-snug tracking-[-0.01em] text-fog">
                {p.title}
              </h3>
              <p className="mt-3 text-[13px] leading-relaxed text-fog/50">{p.body}</p>
            </article>
          ))}
        </div>
      </Container>
    </section>
  );
}
