"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import {
  motion,
  useMotionValue,
  useReducedMotionConfig,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react";
import { getProductById } from "@/lib/products";
import { copy } from "@/lib/brand";
import { Magnetic } from "@/components/Magnetic";

const LINE = {
  hidden: { y: "115%" },
  show: (i: number) => ({
    y: "0%",
    transition: { duration: 0.9, ease: [0.16, 1, 0.3, 1] as const, delay: 0.15 + i * 0.11 },
  }),
};

export function Hero() {
  const reduce = useReducedMotionConfig();
  const sectionRef = useRef<HTMLElement>(null);

  const hero = getProductById(153);
  const satellite = getProductById(158);

  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 45, damping: 18 });
  const sy = useSpring(my, { stiffness: 45, damping: 18 });

  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start start", "end start"] });
  const productY: MotionValue<number> = useTransform(scrollYProgress, [0, 1], [0, 140]);
  const productScale: MotionValue<number> = useTransform(scrollYProgress, [0, 1], [1, 1.22]);
  const textY: MotionValue<number> = useTransform(scrollYProgress, [0, 1], [0, -110]);
  const textOpacity: MotionValue<number> = useTransform(scrollYProgress, [0, 0.55], [1, 0]);

  const heroX: MotionValue<number> = useTransform(sx, [-1, 1], [-18, 18]);
  const heroY: MotionValue<number> = useTransform(sy, [-1, 1], [-12, 12]);
  const heroRotate: MotionValue<number> = useTransform(sy, [-1, 1], [-5, 5]);
  const satX: MotionValue<number> = useTransform(sx, [-1, 1], [14, -14]);
  const satY: MotionValue<number> = useTransform(sy, [-1, 1], [16, -16]);

  if (!hero) return null;

  const onMouseMove = (e: React.MouseEvent) => {
    if (reduce) return;
    const r = sectionRef.current?.getBoundingClientRect();
    if (!r) return;
    mx.set(((e.clientX - r.left) / r.width - 0.5) * 2);
    my.set(((e.clientY - r.top) / r.height - 0.5) * 2);
  };

  return (
    <section
      ref={sectionRef}
      onMouseMove={onMouseMove}
      className="relative flex min-h-[100svh] flex-col justify-end overflow-hidden bg-fog pt-24"
    >
      {/* ghost wordmark */}
      <span
        aria-hidden
        className="pointer-events-none absolute -top-[0.7em] inset-x-0 select-none text-center font-display text-[34vw] uppercase leading-none tracking-[-0.04em] text-ink/[0.045]"
      >
        Sunny
      </span>

      <div className="relative z-10 mx-auto grid w-full max-w-[1500px] flex-1 items-end gap-6 px-6 pb-10 sm:px-8 lg:grid-cols-12 lg:px-14">
        <motion.div
          style={reduce ? undefined : { y: textY, opacity: textOpacity }}
          className="lg:col-span-7"
        >
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.05, duration: 0.6 }}
            className="flex items-center gap-3 text-[10px] font-extrabold uppercase tracking-[0.3em] text-ink-soft"
          >
            <span className="h-px w-8 bg-sun" aria-hidden />
            {copy.hero.eyebrow}
          </motion.p>

          <h1 className="mt-5 font-display uppercase leading-[0.85] tracking-[-0.02em] text-ink">
            {["For", "Every", "Move."].map((w, i) => (
              <span key={i} className="mr-[0.18em] inline-block overflow-hidden align-bottom">
                <motion.span
                  custom={i}
                  variants={LINE}
                  initial={reduce ? { y: 0 } : "hidden"}
                  animate="show"
                  className="inline-block text-[clamp(4.2rem,14.5vw,15rem)]"
                >
                  {w}
                </motion.span>
              </span>
            ))}
          </h1>

          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.65, duration: 0.6 }}
            className="mt-6 max-w-md text-[15px] leading-relaxed text-ink-soft"
          >
            {copy.hero.sub}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8, duration: 0.6 }}
            className="mt-9 flex flex-wrap items-center gap-5"
          >
            <Magnetic>
              <Link
                href="/shop"
                className="inline-flex items-center gap-3 bg-sun px-9 py-4 text-[11px] font-extrabold uppercase tracking-[0.24em] text-white transition-colors hover:bg-sun-deep"
              >
                {copy.hero.cta} <span aria-hidden>→</span>
              </Link>
            </Magnetic>
            <Link
              href="/about"
              className="inline-flex items-center gap-3 border-b border-ink/30 px-1 py-2 text-[11px] font-extrabold uppercase tracking-[0.3em] text-ink transition-colors hover:border-sun hover:text-sun"
            >
              {copy.hero.ctaAlt}
            </Link>
          </motion.div>
        </motion.div>
      </div>

      {/* floating product layers */}
      <motion.div
        style={reduce ? undefined : { y: productY, scale: productScale }}
        className="pointer-events-none absolute inset-0 z-0"
        aria-hidden
      >
        <motion.div
          style={reduce ? undefined : { rotate: heroRotate, x: heroX, y: heroY }}
          className="absolute right-[2%] top-[14%] w-[56vw] max-w-[760px] sm:right-[6%] sm:top-[12%] sm:w-[46vw] will-change-transform"
        >
          <Image
            src={hero.image}
            alt={hero.name}
            width={1600}
            height={1600}
            priority
            sizes="(max-width: 640px) 70vw, 45vw"
            className="blend-stage w-full object-contain drop-shadow-[0_44px_44px_rgba(19,19,18,0.14)]"
          />
          <span className="absolute -left-6 top-4 hidden font-display text-5xl uppercase leading-none tracking-tight text-ink/10 sm:block">
            Nu-01
          </span>
        </motion.div>

        {satellite ? (
          <motion.div
            initial={reduce ? { opacity: 1 } : { opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.9, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="absolute left-[4%] top-[20%] w-[26vw] max-w-[340px] opacity-90 will-change-transform"
            style={reduce ? undefined : { x: satX, y: satY }}
          >
            <Image
              src={satellite.image}
              alt=""
              width={1600}
              height={1600}
              sizes="22vw"
              className="blend-stage w-full object-contain drop-shadow-[0_26px_26px_rgba(19,19,18,0.12)]"
            />
          </motion.div>
        ) : null}
      </motion.div>

      {/* bottom meta row */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1, duration: 0.7 }}
        className="relative z-10 mx-auto flex w-full max-w-[1500px] items-end justify-between px-6 pb-6 sm:px-8 lg:px-14"
      >
        <p className="text-[9px] font-extrabold uppercase tracking-[0.3em] text-faint">
          Scroll to feel sunny
        </p>
        <div className="hidden items-center gap-2 text-[9px] font-extrabold uppercase tracking-[0.3em] text-faint sm:flex">
          62 styles
          <span className="block h-6 w-px bg-line-strong" aria-hidden />
          Made in India
        </div>
        <div className="flex flex-col items-center gap-2 text-ink-soft" aria-hidden>
          <span className="text-[9px] font-extrabold uppercase tracking-[0.3em]">Scroll</span>
          <motion.span
            animate={reduce ? undefined : { y: [0, 7, 0] }}
            transition={{ repeat: Infinity, duration: 1.6, ease: "easeInOut" }}
            className="block h-8 w-px bg-ink/40"
          />
        </div>
      </motion.div>
    </section>
  );
}