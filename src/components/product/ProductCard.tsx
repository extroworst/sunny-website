"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useReducedMotion } from "motion/react";
import { Heart, Plus } from "lucide-react";
import { cn } from "@/lib/cn";
import { formatINR, discountPct } from "@/lib/format";
import { useStore } from "@/lib/cart";
import { isProductSoldOut } from "@/lib/products";
import { QuickAdd, type QuickAddState } from "@/components/product/QuickAdd";
import type { Product } from "@/lib/data.gen";

/**
 * Self-contained product card — image, badge, wishlist, add, meta and price
 * travel together. Dense tile: fills width, minimal internal padding.
 */
export function ProductCard({
  product,
  priority = false,
  index: _index,
  sizes = "(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw",
  className,
}: {
  product: Product;
  priority?: boolean;
  /** Optional ordinal — accepted for callers, not rendered (keeps cards calm). */
  index?: number;
  sizes?: string;
  className?: string;
}) {
  void _index;
  const toggleWishlist = useStore((s) => s.toggleWishlist);
  const isWishlisted = useStore((s) => s.isWishlisted);
  const [fast, setFast] = useState<QuickAddState>(null);
  const reduce = useReducedMotion();
  const hover = product.hoverImage !== product.image;
  const loved = isWishlisted(product.id);
  const salePct = discountPct(product.mrp ?? 0, product.price);
  const hasSale = salePct > 0;
  const soldOut = isProductSoldOut(product);

  return (
    <article className={cn("group flex h-full flex-col bg-inherit", className)}>
      <div className="relative aspect-[4/5] overflow-hidden bg-stage">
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
              "object-contain p-[5%] transition-transform duration-500 ease-out sm:p-[6%]",
              !reduce && "group-hover:scale-[1.03]"
            )}
          />
          {hover ? (
            <Image
              src={product.hoverImage}
              alt=""
              fill
              sizes={sizes}
              className="object-contain p-[5%] opacity-0 transition-opacity duration-500 group-hover:opacity-100 sm:p-[6%]"
            />
          ) : null}
        </Link>

        <div className="absolute left-0 top-0 z-[2] flex flex-col items-start gap-0">
          {product.badge ? (
            <span
              className={cn(
                "px-2 py-1 text-[9px] font-bold uppercase tracking-[0.16em] text-white",
                product.badge === "New" ? "bg-sun" : "bg-ink"
              )}
            >
              {product.badge}
            </span>
          ) : null}
          {hasSale ? (
            <span className="bg-sun px-2 py-1 text-[9px] font-bold uppercase tracking-[0.16em] text-white">
              −{salePct}%
            </span>
          ) : null}
          {soldOut ? (
            <span className="bg-ink px-2 py-1 text-[9px] font-bold uppercase tracking-[0.16em] text-white">
              Sold out
            </span>
          ) : null}
        </div>

        <button
          type="button"
          onClick={() => toggleWishlist(product.id)}
          aria-label={loved ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`}
          aria-pressed={loved}
          className="absolute right-1.5 top-1.5 z-[3] flex h-9 w-9 items-center justify-center rounded-full border border-ink/10 bg-paper/85 text-ink backdrop-blur-sm transition-colors hover:border-sun hover:text-sun sm:right-2 sm:top-2"
        >
          <Heart
            className={cn("h-3.5 w-3.5", loved && "scale-110")}
            strokeWidth={1.8}
            fill={loved ? "currentColor" : "none"}
          />
        </button>

        {!soldOut ? (
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setFast({ product });
            }}
            aria-label={`Add ${product.name}`}
            className="absolute bottom-1.5 right-1.5 z-[3] flex h-8 items-center gap-1 bg-ink px-2.5 text-[10px] font-bold uppercase tracking-[0.16em] text-fog transition-colors hover:bg-sun sm:bottom-2 sm:right-2 sm:h-9 sm:px-3"
          >
            <Plus className="h-3.5 w-3.5" strokeWidth={2} />
            Add
          </button>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col px-2.5 pb-3 pt-2.5 sm:px-3 sm:pb-4 sm:pt-3">
        <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-faint">
          {product.gender} / {product.type}
        </p>
        <h3 className="mt-1 truncate text-[13px] font-bold uppercase leading-snug tracking-[-0.01em] text-ink sm:text-[14px]">
          <Link href={`/product/${product.slug}`} className="transition-colors hover:text-sun">
            {product.name}
          </Link>
        </h3>
        <div className="mt-1.5 flex items-baseline gap-2">
          <span className="text-[14px] font-extrabold tracking-tight text-ink sm:text-[15px]">
            {formatINR(product.price)}
          </span>
          {hasSale && product.mrp ? (
            <span className="text-[11px] text-faint line-through sm:text-[12px]">{formatINR(product.mrp)}</span>
          ) : null}
        </div>
      </div>

      <QuickAdd state={fast} onClose={() => setFast(null)} />
    </article>
  );
}
