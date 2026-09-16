"use client";

import Link from "next/link";
import { HeartCrack } from "lucide-react";
import { useStore } from "@/lib/cart";
import { productsByIds } from "@/lib/products";
import { ProductCard } from "@/components/product/ProductCard";

export function WishlistClient() {
  const wishlist = useStore((s) => s.wishlist);
  const items = productsByIds(wishlist);

  if (items.length === 0) {
    return (
      <div className="flex min-h-[40vh] flex-col items-center justify-center text-center">
        <span className="flex h-16 w-16 items-center justify-center rounded-full border border-line-strong text-ink-soft" aria-hidden>
          <HeartCrack className="h-7 w-7" strokeWidth={1.6} />
        </span>
        <p className="mt-6 flex items-center gap-3 text-[10px] font-extrabold uppercase tracking-[0.3em] text-ink-soft">
          <span className="h-px w-8 bg-sun" aria-hidden />
          Wishlist
        </p>
        <h1 className="mt-4 font-display text-[clamp(2.4rem,7vw,5rem)] uppercase leading-[0.9] tracking-[-0.02em] text-ink">
          Nothing saved yet
        </h1>
        <p className="mt-5 max-w-md text-[15px] leading-relaxed text-ink-soft">
          Tap the heart on any product to keep it here for later.
        </p>
        <Link
          href="/shop"
          className="mt-8 bg-ink px-9 py-4 text-[11px] font-extrabold uppercase tracking-[0.24em] text-fog transition-colors hover:bg-sun"
        >
          Shop the collection
        </Link>
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="flex items-center gap-3 text-[10px] font-extrabold uppercase tracking-[0.3em] text-ink-soft">
            <span className="h-px w-8 bg-sun" aria-hidden />
            Wishlist
          </p>
          <h1 className="mt-4 font-display text-[clamp(2.4rem,7vw,5rem)] uppercase leading-[0.9] tracking-[-0.02em] text-ink">
            Saved pairs
          </h1>
        </div>
        <p className="text-[12px] font-bold uppercase tracking-[0.18em] text-ink-soft">
          {items.length} {items.length === 1 ? "pair" : "pairs"}
        </p>
      </div>

      <ul className="-mx-6 mt-10 grid grid-cols-2 gap-px bg-line sm:mx-0 sm:grid-cols-3 lg:grid-cols-4">
        {items.map((p) => (
          <li key={p.id} className="min-w-0 bg-fog pb-1">
            <ProductCard product={p} sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw" />
          </li>
        ))}
      </ul>

      <p className="mt-12 text-[11px] leading-relaxed text-faint">
        Your wishlist is saved on this device. Saved to your bag from a product&apos;s page — pick your size and tap Add
        to bag.
      </p>
    </div>
  );
}