"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useReducedMotionConfig } from "motion/react";
import { Heart, Plus } from "lucide-react";
import { cn } from "@/lib/cn";
import { formatINR, discountPct } from "@/lib/format";
import { useStore } from "@/lib/cart";
import { QuickAdd, type QuickAddState } from "@/components/product/QuickAdd";
import type { Product } from "@/lib/data.gen";

/**
 * ProductCard — quick-add opens a size-selection sheet instead of silently
 * adding the first size. Wishlist is persisted per product id.
 */
export function ProductCard({
  product,
  priority = false,
  index,
  sizes = "(max-width: 640px) 60vw, (max-width: 1024px) 40vw, 22vw",
}: {
  product: Product;
  priority?: boolean;
  index?: number;
  sizes?: string;
}) {
  const { toggleWishlist, isWishlisted } = useStore();
  const [fast, setFast] = useState<QuickAddState>(null);
  const reduce = useReducedMotionConfig();
  const hover = product.hoverImage !== product.image;
  const loved = isWishlisted(product.id);
  const salePct = discountPct(product.mrp ?? 0, product.price);
  const hasSale = salePct > 0;

  return (
    <article data-cursor="view" className="group flex h-full flex-col">
      <div className="relative block aspect-[4/5] overflow-hidden bg-stage">
        <Link
          href={`/product/${product.slug}`}
          aria-label={product.name}
          className="absolute inset-0 z-[1]"
        >
          <Image
            src={product.image}
            alt={product.name}
            fill
            sizes={sizes}
            priority={priority}
            className={cn(
              "blend-stage object-contain p-[7%] transition-transform duration-700 ease-out",
              reduce ? "" : "group-hover:scale-[1.08] group-hover:-rotate-1",
              hover && "opacity-100 group-hover:opacity-0"
            )}
          />
          {hover ? (
            <Image
              src={product.hoverImage}
              alt=""
              fill
              sizes={sizes}
              className={cn(
                "blend-stage object-contain p-[7%] transition-transform duration-700 ease-out",
                reduce ? "" : "group-hover:scale-[1.02] group-hover:-rotate-1",
                "opacity-0 group-hover:opacity-100"
              )}
            />
          ) : null}
        </Link>

        {/* Badges */}
        <div className="absolute left-0 top-0 z-[2] flex flex-col items-start gap-1">
          {product.badge ? (
            <span
              className={cn(
                "px-3 py-1.5 text-[9px] font-extrabold uppercase tracking-[0.28em] text-white",
                product.badge === "New" ? "bg-sun" : "bg-ink"
              )}
            >
              {product.badge}
            </span>
          ) : null}
          {hasSale ? (
            <span className="bg-sun px-3 py-1.5 text-[9px] font-extrabold uppercase tracking-[0.28em] text-white">
              {salePct}% off
            </span>
          ) : null}
        </div>

        {typeof index === "number" ? (
          <span className="absolute bottom-2 right-3 z-[2] font-display text-sm tracking-tight text-ink/30">
            №{String(index).padStart(2, "0")}
          </span>
        ) : null}

        {/* Wishlist */}
        <button
          type="button"
          onClick={() => toggleWishlist(product.id)}
          aria-label={loved ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`}
          aria-pressed={loved}
          className="absolute right-2.5 top-2.5 z-[3] flex h-9 w-9 items-center justify-center rounded-full border border-ink/15 bg-fog/70 text-ink backdrop-blur-sm transition-all hover:border-sun hover:text-sun"
        >
          <Heart
            className={cn("h-4 w-4 transition-transform", loved && "scale-110")}
            strokeWidth={1.8}
            fill={loved ? "currentColor" : "none"}
          />
        </button>

        {/* Quick add */}
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            setFast({ product });
          }}
          aria-label={`Quick add ${product.name}`}
          className="absolute inset-x-2.5 bottom-2.5 z-[3] flex h-11 items-center justify-center gap-2 bg-ink/90 text-[10px] font-extrabold uppercase tracking-[0.22em] text-fog opacity-100 backdrop-blur-sm transition-all duration-300 hover:bg-sun sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100"
        >
          <Plus className="h-4 w-4" strokeWidth={2} />
          Add
        </button>
      </div>

      <div className="mt-4 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[9px] font-extrabold uppercase tracking-[0.24em] text-faint">
            {product.gender} / {product.type}
          </p>
          <h3 className="mt-1 truncate font-display text-xl uppercase leading-none tracking-tight text-ink transition-colors group-hover:text-sun">
            <Link href={`/product/${product.slug}`} tabIndex={-1} aria-hidden>
              {product.name}
            </Link>
          </h3>
        </div>
        <div className="flex shrink-0 flex-col items-end gap-1">
          <span className="font-display text-xl tracking-tight text-ink">{formatINR(product.price)}</span>
          {hasSale && product.mrp ? (
            <span className="text-[11px] text-faint line-through">{formatINR(product.mrp)}</span>
          ) : null}
        </div>
      </div>

      <QuickAdd state={fast} onClose={() => setFast(null)} />
    </article>
  );
}