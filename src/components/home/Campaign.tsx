"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { motion, useReducedMotionConfig, useScroll, useTransform } from "motion/react";
import { copy } from "@/lib/brand";

export function Campaign() {
  const reduce = useReducedMotionConfig();
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["-12%", "12%"]);

  return (
    <section ref={ref} className="relative h-[92vh] overflow-hidden bg-night">
      <motion.div style={reduce ? undefined : { y }} className="absolute -inset-y-[12%] inset-x-0">
        <Image
          src="/campaign/campaign-bloom.jpg"
          alt="Sunny Footwear — the Nu collection"
          fill
          sizes="100vw"
          priority
          className="object-cover"
        />
      </motion.div>

      <div className="absolute inset-0 bg-gradient-to-t from-night/85 via-night/10 to-night/30" aria-hidden />

      <div className="relative z-10 flex h-full items-end">
        <div className="mx-auto w-full max-w-[1500px] px-6 pb-16 sm:px-8 lg:px-14">
          <motion.p
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.6 }}
            className="flex items-center gap-3 text-[10px] font-extrabold uppercase tracking-[0.3em] text-fog/70"
          >
            <span className="h-px w-8 bg-sun" aria-hidden />
            {copy.campaign.eyebrow}
          </motion.p>

          <h2 className="mt-5 font-display uppercase leading-[0.88] tracking-[-0.02em] text-fog">
            {copy.campaign.title.map((line, i) => (
              <span key={i} className={i > 0 ? "block text-sun" : "block"}>
                <span
                  className="inline-block"
                  style={{ fontSize: "clamp(3.4rem,12vw,11rem)" }}
                >
                  {line}
                </span>
              </span>
            ))}
          </h2>

          <div className="mt-8 flex flex-wrap items-end justify-between gap-8">
            <p className="max-w-sm text-[15px] leading-relaxed text-fog/75">{copy.campaign.body}</p>
            <Link
              href={copy.campaign.href}
              data-cursor="view"
              className="inline-flex items-center gap-3 bg-fog px-9 py-4 text-[11px] font-extrabold uppercase tracking-[0.24em] text-ink transition-colors hover:bg-sun hover:text-white"
            >
              {copy.campaign.cta} <span aria-hidden>→</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}