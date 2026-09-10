"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { copy } from "@/lib/brand";

gsap.registerPlugin(ScrollTrigger);

export function Manifesto() {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>(".m-line").forEach((el) => {
        gsap.fromTo(
          el,
          { yPercent: 110 },
          {
            yPercent: 0,
            duration: 1,
            ease: "power4.out",
            scrollTrigger: {
              trigger: el,
              start: "top 82%",
            },
          }
        );
      });
      gsap.fromTo(
        root.querySelector(".m-claim"),
        { opacity: 0, y: 30 },
        {
          opacity: 1,
          y: 0,
          duration: 0.8,
          stagger: 0.12,
          ease: "power2.out",
          scrollTrigger: { trigger: root, start: "top 70%" },
        }
      );
    }, ref);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={ref} className="grain relative overflow-hidden bg-night py-28 text-fog sm:py-36 lg:py-44">
      <div className="mx-auto w-full max-w-[1500px] px-6 sm:px-8 lg:px-14">
        <p className="flex items-center gap-3 text-[10px] font-extrabold uppercase tracking-[0.3em] text-fog/50">
          <span className="h-px w-8 bg-sun" aria-hidden />
          {copy.manifesto.eyebrow}
        </p>

        <h2 className="mt-8 font-display uppercase leading-[0.9] tracking-[-0.02em] text-fog">
          {copy.manifesto.lines.map((line, i) => (
            <span key={i} className="block overflow-hidden">
              <span
                className="m-line inline-block"
                style={{
                  fontSize: "clamp(3.2rem, 11vw, 10.5rem)",
                  WebkitTextStroke: i === 1 ? "1px rgba(242,241,236,0.65)" : undefined,
                  color: i === 1 ? "transparent" : undefined,
                }}
              >
                {line}
              </span>
            </span>
          ))}
        </h2>

        <p className="mt-10 max-w-2xl text-[15px] leading-relaxed text-fog/60">{copy.manifesto.body}</p>

        <div className="mt-16 grid grid-cols-1 gap-px bg-line-strong/20 sm:grid-cols-2 lg:grid-cols-4">
          {copy.manifesto.claims.map((c) => (
            <div key={c.n} className="m-claim border border-fog/10 p-7 lg:p-8">
              <span className="font-display text-lg text-sun">{c.n}</span>
              <h3 className="mt-5 font-display text-xl uppercase leading-tight tracking-tight text-fog">
                {c.title}
              </h3>
              <p className="mt-3 text-[13px] leading-relaxed text-fog/55">{c.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}