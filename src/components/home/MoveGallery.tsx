"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { getProductById } from "@/lib/products";
import { ProductCard } from "@/components/product/ProductCard";
import { ScrollRail } from "@/components/product/ScrollRail";
import { copy } from "@/lib/brand";
import { cn } from "@/lib/cn";

const SLIDERS = [111, 110, 113, 119, 122, 127, 108, 109, 115];

function Panel({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("flex shrink-0 flex-col justify-center", className)}>{children}</div>;
}

export function MoveGallery() {
  const products = SLIDERS.map((id) => getProductById(id)).filter(Boolean);

  return (
    <section className="relative bg-fog py-16 sm:py-24">
      <ScrollRail
        ariaLabel="Built to Move products"
        className="items-stretch gap-6 pl-6 sm:pl-10 lg:gap-10 lg:pl-14"
      >
        <Panel className="w-[85vw] lg:w-[44vw]">
          <p className="flex items-center gap-3 text-[10px] font-extrabold uppercase tracking-[0.3em] text-ink-soft">
            <span className="h-px w-8 bg-sun" aria-hidden />
            {copy.gallery.eyebrow}
          </p>
          <h2 className="mt-6 font-display text-[clamp(3.6rem,10vw,10rem)] uppercase leading-[0.85] tracking-[-0.02em] text-ink">
            Built
            <br />
            to move.
          </h2>
          <p className="mt-6 max-w-sm text-[15px] leading-relaxed text-ink-soft">{copy.gallery.sub}</p>
          <p className="mt-8 flex items-center gap-4 text-[10px] font-extrabold uppercase tracking-[0.3em] text-faint">
            <span aria-hidden>Drag</span>
            <span className="h-px w-16 bg-line-strong" />
            <span aria-hidden>Scroll</span>
          </p>
        </Panel>

        {products.map((p) =>
          p ? (
            <Panel key={p.id} className="w-[78vw] sm:w-[46vw] lg:w-[33vw]">
              <ProductCard product={p} sizes="26vw" />
            </Panel>
          ) : null
        )}

        <Panel className="w-[70vw] lg:w-[36vw]">
          <LinkLabel href="/shop" text="See the whole collection" />
        </Panel>
      </ScrollRail>
    </section>
  );
}

function LinkLabel({ href, text }: { href: string; text: string }) {
  return (
    <Link
      href={href}
      data-cursor="view"
      className="group inline-flex w-max items-center gap-6"
    >
      <span className="font-display text-3xl uppercase leading-none tracking-tight text-ink transition-colors group-hover:text-sun sm:text-5xl">
        {text}
      </span>
      <span
        aria-hidden
        className="flex h-16 w-16 items-center justify-center rounded-full border border-ink/25 font-display text-3xl text-ink transition-all duration-300 group-hover:rotate-45 group-hover:border-transparent group-hover:bg-sun group-hover:text-white"
      >
        →
      </span>
    </Link>
  );
}