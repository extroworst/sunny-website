"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { getProductById } from "@/lib/products";
import { ProductCard } from "@/components/product/ProductCard";
import { ScrollRail } from "@/components/product/ScrollRail";
import { RAIL_CTA, RAIL_ITEM } from "@/components/product/density";
import { cn } from "@/lib/cn";

const SLIDER_IDS = [111, 110, 113, 119, 122, 127, 108, 109, 115];

function Panel({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("flex shrink-0 snap-start flex-col justify-center", className)}>{children}</div>;
}

export function MoveGallery() {
  const products = SLIDER_IDS.map((id) => getProductById(id)).filter(Boolean);

  return (
    <section className="bg-paper py-10 sm:py-16 lg:py-24">
      {/* gap-0 on rail: copy panel then products sit edge-to-edge */}
      <ScrollRail ariaLabel="Built to move" className="items-stretch">
        <Panel className="w-[78vw] max-w-[380px] shrink-0 border-r border-line px-5 sm:w-[42vw] sm:max-w-none sm:px-8 lg:w-[32vw] lg:px-12">
          <p className="text-[10px] font-bold uppercase tracking-[0.28em] text-ink-soft">
            Sliders, flip-flops & more
          </p>
          <h2 className="mt-4 font-sans text-[clamp(2.4rem,7.5vw,5rem)] font-extrabold uppercase leading-[0.9] tracking-[-0.04em] text-ink">
            Built
            <br />
            to move.
          </h2>
          <p className="mt-4 max-w-xs text-[14px] leading-relaxed text-ink-soft">
            Pick a pair. Take it everywhere.
          </p>
          <p className="mt-6 text-[10px] font-bold uppercase tracking-[0.28em] text-faint">
            Drag · Scroll
          </p>
        </Panel>

        {products.map((p) =>
          p ? (
            <Panel key={p.id} className={RAIL_ITEM}>
              <ProductCard product={p} />
            </Panel>
          ) : null
        )}

        <Panel className={RAIL_CTA}>
          <Link
            href="/shop?type=sliders"
            className="group inline-flex items-center gap-3 text-[13px] font-extrabold uppercase tracking-[0.18em] text-ink"
          >
            See all
            <span
              aria-hidden
              className="flex h-11 w-11 items-center justify-center rounded-full border border-ink/20 transition-all duration-300 group-hover:border-transparent group-hover:bg-sun group-hover:text-white"
            >
              →
            </span>
          </Link>
        </Panel>
      </ScrollRail>
    </section>
  );
}
