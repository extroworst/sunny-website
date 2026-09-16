"use client";

import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotionConfig } from "motion/react";
import { Minus, Plus, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { formatSize, formatINR } from "@/lib/format";
import { useStore } from "@/lib/cart";
import { isProductSoldOut, sizeAvailable } from "@/lib/products";
import type { Product } from "@/lib/data.gen";

export type QuickAddState = { product: Product } | null;

export function QuickAdd({ state, onClose }: { state: QuickAddState; onClose: () => void }) {
  const product = state?.product ?? null;
  const add = useStore((s) => s.add);
  const setCartOpen = useStore((s) => s.setCartOpen);
  const reduce = useReducedMotionConfig();
  const [size, setSize] = useState<string>("");
  const [qty, setQty] = useState(1);
  const [sizeError, setSizeError] = useState(false);
  const [added, setAdded] = useState(false);
  const prevProduct = useRef<number | null>(null);

  const needsSize = useMemo(() => product ? product.sizes.length > 0 : false, [product]);

  // Reset per product whenever the target changes.
  useEffect(() => {
    if (product && prevProduct.current !== product.id) {
      prevProduct.current = product.id;
      setSize("");
      setQty(1);
      setSizeError(false);
      setAdded(false);
    }
  }, [product]);

  if (!product) return null;

  function submit() {
    if (!product) return;
    if (isProductSoldOut(product)) {
      setSizeError(true);
      return;
    }
    const chosenSize = needsSize ? size : product.sizes[0] || "One size";
    if (needsSize && !chosenSize) {
      setSizeError(true);
      return;
    }
    if (needsSize && !sizeAvailable(product, chosenSize)) {
      setSizeError(true);
      return;
    }
    const limit = product.stockBySize ? Math.max(1, Math.floor(product.stockBySize[chosenSize] ?? 0)) : qty;
    add(product, { size: chosenSize, qty: Math.min(qty, limit) });
    setAdded(true);
    window.setTimeout(() => {
      onClose();
      setCartOpen(true);
    }, 420);
  }

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[80]">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          onClick={onClose}
          className="absolute inset-0 bg-ink/60 backdrop-blur-sm"
          aria-hidden
        />
        <motion.div
          initial={reduce ? { y: "100%" } : { y: "100%" }}
          animate={{ y: 0 }}
          exit={{ y: "100%" }}
          transition={{ type: "tween", duration: 0.34, ease: [0.32, 0.72, 0, 1] }}
          role="dialog"
          aria-modal="true"
          aria-label={product.name}
          className="absolute inset-x-0 bottom-0 mx-auto flex h-fit max-h-[92vh] w-full max-w-[520px] flex-col bg-fog shadow-2xl outline-none"
        >
          <div className="flex items-start justify-between gap-4 border-b border-line p-5">
            <div className="flex items-center gap-4">
              <div className="relative h-20 w-20 shrink-0 overflow-hidden bg-stage">
                <Image
                  src={product.image}
                  alt={product.name}
                  fill
                  sizes="80px"
                  className="blend-stage object-contain p-1.5"
                />
              </div>
              <div className="min-w-0">
                <p className="text-[9px] font-extrabold uppercase tracking-[0.22em] text-faint">
                  {product.gender} / {product.type}
                </p>
                <h2 className="mt-0.5 truncate font-display text-xl uppercase leading-none tracking-tight text-ink">
                  {product.name}
                </h2>
                <p className="mt-1.5 font-display text-lg tracking-tight text-ink">{formatINR(product.price)}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-line-strong text-ink transition-colors hover:border-ink"
            >
              <X className="h-5 w-5" strokeWidth={1.6} />
            </button>
          </div>

          {added ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 py-14 text-center">
              <motion.p
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="font-display text-3xl uppercase tracking-tight text-ink"
              >
                Added to bag
              </motion.p>
              <p className="text-sm text-ink-soft">
                {product.name} · {needsSize ? formatSize(size) : "One size"} · Qty {qty}
              </p>
            </div>
          ) : (
            <div className="overflow-y-auto px-5 py-5" data-lenis-prevent>
              {needsSize ? (
                <>
                  <div className="flex items-center justify-between">
                    <p className="text-[10px] font-extrabold uppercase tracking-[0.26em] text-faint">
                      Select size (UK)
                    </p>
                    {size ? (
                      <span className="text-[12px] font-bold text-ink">{formatSize(size)}</span>
                    ) : null}
                  </div>
                  <div className="mt-3 grid grid-cols-5 gap-2">
                    {product.sizes.map((s) => {
                      const available = !product.stockBySize || (product.stockBySize[s] ?? 0) > 0;
                      return (
                        <button
                          key={s}
                          type="button"
                          onClick={() => {
                            if (!available) return;
                            setSize(s);
                            setSizeError(false);
                          }}
                          aria-pressed={size === s}
                          aria-disabled={!available}
                          disabled={!available}
                          title={available ? undefined : "Sold out"}
                          className={cn(
                            "flex items-center justify-center border py-3 text-[12px] font-bold transition-all duration-200",
                            !available
                              ? "cursor-not-allowed border-line-strong/60 text-faint line-through decoration-faint/60"
                              : size === s
                                ? "border-ink bg-ink text-fog shadow-[4px_4px_0_0_var(--color-sun)]"
                                : "border-line-strong text-ink hover:border-ink"
                          )}
                        >
                          {formatSize(s)}
                        </button>
                      );
                    })}
                  </div>
                  <AnimatePresence>
                    {sizeError ? (
                      <motion.p
                        initial={{ opacity: 0, y: -4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        role="alert"
                        className="mt-3 text-[12px] font-bold text-sun"
                      >
                        {isProductSoldOut(product)
                          ? "This style is sold out."
                          : size && !sizeAvailable(product, size)
                            ? "That size is sold out — pick another."
                            : "Please select a size to add this to your bag."}
                      </motion.p>
                    ) : null}
                  </AnimatePresence>
                </>
              ) : (
                <p className="text-[10px] font-extrabold uppercase tracking-[0.26em] text-faint">
                  One size
                </p>
              )}

              <div className="mt-6 flex items-center justify-between gap-4">
                <label className="flex items-center gap-3 text-[11px] font-bold uppercase tracking-[0.18em] text-ink-soft">
                  Qty
                  <span className="flex items-center border border-line-strong">
                    <button
                      type="button"
                      onClick={() => setQty((q) => Math.max(1, q - 1))}
                      aria-label="Decrease quantity"
                      className="flex h-11 w-11 items-center justify-center text-ink transition-colors hover:text-sun"
                    >
                      <Minus className="h-4 w-4" strokeWidth={1.6} />
                    </button>
                    <span className="w-9 text-center font-display text-sm font-bold">{qty}</span>
                    <button
                      type="button"
                      onClick={() => setQty((q) => Math.min(20, q + 1))}
                      aria-label="Increase quantity"
                      className="flex h-11 w-11 items-center justify-center text-ink transition-colors hover:text-sun"
                    >
                      <Plus className="h-4 w-4" strokeWidth={1.6} />
                    </button>
                  </span>
                </label>
                <button
                  type="button"
                  onClick={submit}
                  className="flex-1 bg-sun px-6 py-4 text-[11px] font-extrabold uppercase tracking-[0.24em] text-white transition-colors hover:bg-sun-deep"
                >
                  Add to bag
                </button>
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
