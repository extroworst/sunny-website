"use client";

import Image from "next/image";
import { useRef } from "react";
import { motion, useReducedMotionConfig, useScroll, useTransform } from "motion/react";
import { getProductById } from "@/lib/products";

export function FloatSection() {
  const reduce = useReducedMotionConfig();
  const ref = useRef<HTMLElement>(null);
  const hero = getProductById(158);

  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const scale = useTransform(scrollYProgress, [0.08, 0.9], [0.82, 1.18]);
  const capY = useTransform(scrollYProgress, [0.4, 0.85], [60, 0]);
  const capOpacity = useTransform(scrollYProgress, [0.05, 0.35], [0, 1]);

  if (!hero) return null;

  return (
    <section ref={ref} className="relative h-[210vh] bg-paper">
      <div className="sticky top-0 flex h-screen flex-col items-center justify-center overflow-hidden">
        <span
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-16 select-none text-center font-display text-[18vw] uppercase leading-none tracking-[-0.03em] text-ink/[0.05]"
        >
          Everyday
        </span>

        <motion.div
          style={reduce ? undefined : { scale }}
          className="relative z-10 w-[72vw] max-w-[820px] will-change-transform sm:w-[54vw]"
        >
          <Image
            src={hero.image}
            alt={hero.name}
            width={1600}
            height={1600}
            priority
            sizes="(max-width: 640px) 82vw, 54vw"
            className="blend-stage w-full object-contain drop-shadow-[0_40px_40px_rgba(19,19,18,0.1)]"
          />
          <span className="absolute -left-4 top-2 font-display text-6xl uppercase leading-none tracking-tight text-ink/10">
            NUL-02
          </span>
        </motion.div>

        <motion.p
          style={reduce ? undefined : { y: capY, opacity: capOpacity }}
          className="absolute bottom-[12vh] z-10 px-6 text-center font-display text-[clamp(1.8rem,5vw,4rem)] uppercase leading-[0.9] tracking-tight text-ink"
        >
          Comfort you can <span className="text-sun">feel.</span>
        </motion.p>

        <span className="absolute right-6 top-1/2 hidden -translate-y-1/2 rotate-90 text-[9px] font-extrabold uppercase tracking-[0.4em] text-ink-soft/50 lg:block">
          The everyday
        </span>
      </div>
    </section>
  );
}