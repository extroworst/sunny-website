"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { getProductById } from "@/lib/products";

type Slide = {
  id: string;
  title: string[];
  line: string;
  cta: string;
  href: string;
  image: string;
  alt: string;
};

const SLIDES: Slide[] = [
  {
    id: "nu",
    title: ["MOVE.", "LIVE.", "SUNNY."],
    line: "Made to move.",
    cta: "Shop now",
    href: "/shop",
    image: getProductById(153)?.image ?? "/campaign/hero-campaign.jpg",
    alt: "Sunny NU-01 men shoes",
  },
  {
    id: "women",
    title: ["SOFT.", "BOLD.", "YOURS."],
    line: "New for her.",
    cta: "Shop women",
    href: "/shop?gender=women",
    image: getProductById(158)?.image ?? "/campaign/shoe-primrose.jpg",
    alt: "Sunny NUL-02 women shoes",
  },
  {
    id: "kids",
    title: ["PLAY.", "LEARN.", "GROW."],
    line: "Built for little feet.",
    cta: "Shop kids",
    href: "/shop?gender=kids",
    image: getProductById(163)?.image ?? "/campaign/shoe-madagascar.jpg",
    alt: "Sunny NUK-05 kids shoes",
  },
];

export function Hero() {
  const reduce = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const total = SLIDES.length;
  const slide = SLIDES[index]!;

  const go = useCallback(
    (next: number) => {
      setIndex(((next % total) + total) % total);
    },
    [total]
  );

  useEffect(() => {
    if (reduce || paused) return;
    const t = window.setInterval(() => go(index + 1), 5600);
    return () => window.clearInterval(t);
  }, [index, go, paused, reduce]);

  // Touch swipe
  const [touchX, setTouchX] = useState<number | null>(null);

  return (
    <section
      className="relative isolate min-h-[100svh] overflow-hidden bg-fog pt-[calc(4.75rem+env(safe-area-inset-top))]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={(e) => setTouchX(e.changedTouches[0]?.clientX ?? null)}
      onTouchEnd={(e) => {
        if (touchX == null) return;
        const dx = (e.changedTouches[0]?.clientX ?? touchX) - touchX;
        if (Math.abs(dx) > 48) go(index + (dx < 0 ? 1 : -1));
        setTouchX(null);
      }}
      aria-roledescription="carousel"
      aria-label="Featured collection"
    >
      <div className="mx-auto grid min-h-[calc(100svh-4.75rem)] w-full max-w-[1440px] grid-cols-1 items-center gap-8 px-5 pb-16 pt-6 sm:px-8 lg:grid-cols-12 lg:gap-10 lg:px-12 lg:pb-20">
        {/* Copy */}
        <div className="relative z-10 lg:col-span-5">
          <AnimatePresence mode="wait">
            <motion.div
              key={slide.id}
              initial={reduce ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? undefined : { opacity: 0, y: -12 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            >
              <h1 className="font-sans text-[clamp(3.2rem,10vw,6.5rem)] font-extrabold uppercase leading-[0.88] tracking-[-0.04em] text-ink">
                {slide.title.map((line) => (
                  <span key={line} className="block">
                    {line}
                  </span>
                ))}
              </h1>
              <p className="mt-5 text-[13px] font-medium tracking-[0.04em] text-ink-soft">
                {slide.line}
              </p>
              <Link
                href={slide.href}
                className="mt-8 inline-flex items-center gap-3 bg-ink px-8 py-3.5 text-[11px] font-bold uppercase tracking-[0.22em] text-fog transition-colors hover:bg-sun"
              >
                {slide.cta} <span aria-hidden>→</span>
              </Link>
            </motion.div>
          </AnimatePresence>

          {/* Controls */}
          <div className="mt-12 flex items-center gap-5">
            <div className="flex items-center gap-2" aria-hidden>
              <span className="text-[11px] font-bold tabular-nums tracking-wide text-ink">
                {String(index + 1).padStart(2, "0")}
              </span>
              <span className="h-px w-8 bg-ink/30" />
              <span className="text-[11px] font-bold tabular-nums tracking-wide text-faint">
                {String(total).padStart(2, "0")}
              </span>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => go(index - 1)}
                aria-label="Previous slide"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-ink/15 text-ink transition-colors hover:border-ink hover:bg-ink hover:text-fog"
              >
                ←
              </button>
              <button
                type="button"
                onClick={() => go(index + 1)}
                aria-label="Next slide"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-ink/15 text-ink transition-colors hover:border-ink hover:bg-ink hover:text-fog"
              >
                →
              </button>
            </div>
            <div className="ml-auto flex gap-1.5 sm:ml-0" role="tablist" aria-label="Slides">
              {SLIDES.map((s, i) => (
                <button
                  key={s.id}
                  type="button"
                  role="tab"
                  aria-selected={i === index}
                  aria-label={`Show slide ${i + 1}`}
                  onClick={() => go(i)}
                  className={cnDot(i === index)}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Product visual */}
        <div className="relative lg:col-span-7">
          <div className="relative mx-auto aspect-square w-full max-w-[720px]">
            <AnimatePresence mode="wait">
              <motion.div
                key={slide.id}
                initial={reduce ? false : { opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={reduce ? undefined : { opacity: 0, scale: 1.02 }}
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                className="absolute inset-0"
              >
                <Image
                  src={slide.image}
                  alt={slide.alt}
                  fill
                  priority={index === 0}
                  sizes="(max-width: 1024px) 90vw, 50vw"
                  className="object-contain drop-shadow-[0_40px_60px_rgba(17,17,17,0.12)]"
                />
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}

function cnDot(active: boolean) {
  return [
    "h-1.5 rounded-full transition-all duration-300",
    active ? "w-6 bg-sun" : "w-1.5 bg-ink/20 hover:bg-ink/40",
  ].join(" ");
}
