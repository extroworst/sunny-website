"use client";

import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotionConfig } from "motion/react";
import { Minus, Plus, AlertTriangle, X } from "lucide-react";
import { useStore, validateCartLine } from "@/lib/cart";
import { formatINR, formatSize, formatColor } from "@/lib/format";
import { calcTotals } from "@/lib/pricing";
import { BESTSELLERS } from "@/lib/products";
import { brand } from "@/lib/brand";
import { stopScroll, startScroll } from "@/lib/scroll";
import { cn } from "@/lib/cn";
import { useEffect } from "react";

export function CartDrawer() {
  const { lines, count, setCartOpen, remove, updateQty, cartOpen } = useStore();
  const reduce = useReducedMotionConfig();
  const totals = calcTotals(lines);

  useEffect(() => {
    if (!cartOpen) return;
    stopScroll();
    return () => startScroll();
  }, [cartOpen]);

  const recos = BESTSELLERS.filter((p) => !lines.some((l) => l.id === p.id)).slice(0, 3);

  return (
    <AnimatePresence>
      {cartOpen ? (
        <div className="fixed inset-0 z-[80]">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            onClick={() => setCartOpen(false)}
            className="absolute inset-0 bg-ink/60 backdrop-blur-sm"
            aria-hidden
          />
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={reduce ? { x: "100%" } : { x: "100%" }}
            transition={{ type: "tween", duration: 0.4, ease: [0.32, 0.72, 0, 1] }}
            className="absolute inset-y-0 right-0 flex w-full max-w-[440px] flex-col bg-fog shadow-2xl"
            role="dialog"
            aria-modal="true"
            aria-label="Shopping bag"
            onKeyDown={(e) => e.key === "Escape" && setCartOpen(false)}
          >
            <div className="flex items-center justify-between border-b border-line px-6 py-5">
              <div>
                <h2 className="font-display text-2xl uppercase leading-none tracking-tight text-ink">Your bag</h2>
                <p className="mt-1 text-[10px] font-bold uppercase tracking-[0.24em] text-ink-soft">
                  {count} {count === 1 ? "item" : "items"}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCartOpen(false)}
                aria-label="Close bag"
                className="flex h-11 w-11 items-center justify-center rounded-full border border-line-strong text-ink transition-colors hover:border-ink"
              >
                <X className="h-5 w-5" strokeWidth={1.6} />
              </button>
            </div>

            {lines.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-6 px-8 text-center">
                <p className="font-display text-[2.6rem] uppercase leading-none tracking-tight text-ink/20">
                  Your bag is empty
                </p>
                <p className="max-w-[240px] text-sm leading-relaxed text-ink-soft">
                  Make your move — the collection’s waiting.
                </p>
                <Link
                  href="/shop"
                  onClick={() => setCartOpen(false)}
                  className="bg-ink px-8 py-4 text-[11px] font-extrabold uppercase tracking-[0.24em] text-fog transition-colors hover:bg-sun"
                >
                  Start shopping
                </Link>
              </div>
            ) : (
              <>
                <ul className="flex-1 overflow-y-auto px-6 py-6" data-lenis-prevent>
                  <AnimatePresence initial={false}>
                    {lines.map((l) => {
                      const check = validateCartLine(l);
                      return (
                        <motion.li
                          key={l.key}
                          layout
                          initial={{ opacity: 0, y: 12 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, x: 24 }}
                          className={cn("relative mb-5 flex gap-5 border-b border-line pb-5", !check.valid && "opacity-80")}
                        >
                          <div className="h-24 w-24 shrink-0 bg-stage">
                            <Image
                              src={l.image}
                              alt={l.name}
                              width={96}
                              height={96}
                              className="blend-stage h-full w-full object-contain"
                            />
                          </div>
                          <div className="flex flex-1 flex-col">
                            {!check.valid ? (
                              <p className="mb-1 flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-[0.14em] text-sun">
                                <AlertTriangle className="h-3.5 w-3.5" strokeWidth={2} />
                                {check.reason}
                              </p>
                            ) : null}
                            <Link
                              href={`/product/${l.slug}`}
                              onClick={() => setCartOpen(false)}
                              className="font-display text-lg uppercase leading-tight tracking-tight text-ink hover:text-sun"
                            >
                              {l.name}
                            </Link>
                            <p className="mt-0.5 text-[10px] font-bold uppercase tracking-[0.2em] text-faint">
                              {l.gender} · {formatSize(l.size)}
                              {l.color ? ` · ${formatColor(l.color)}` : ""}
                            </p>
                            <span className="mt-1 text-sm font-bold text-ink">{formatINR(l.price)}</span>
                            <div className="mt-auto flex items-center justify-between gap-4">
                              <div className="flex items-center">
                                <button
                                  type="button"
                                  onClick={() => updateQty(l.key, l.qty - 1)}
                                  aria-label="Decrease quantity"
                                  className="flex h-8 w-8 items-center justify-center text-ink transition-colors hover:text-sun"
                                >
                                  <Minus className="h-3.5 w-3.5" strokeWidth={2} />
                                </button>
                                <span className="w-6 text-center text-sm font-bold">{l.qty}</span>
                                <button
                                  type="button"
                                  onClick={() => updateQty(l.key, l.qty + 1)}
                                  aria-label="Increase quantity"
                                  className="flex h-8 w-8 items-center justify-center text-ink transition-colors hover:text-sun"
                                >
                                  <Plus className="h-3.5 w-3.5" strokeWidth={2} />
                                </button>
                              </div>
                              <button
                                type="button"
                                onClick={() => remove(l.key)}
                                className="text-[10px] font-bold uppercase tracking-[0.22em] text-faint underline-offset-4 hover:text-sun hover:underline"
                              >
                                Remove
                              </button>
                            </div>
                          </div>
                        </motion.li>
                      );
                    })}
                  </AnimatePresence>

                  {recos.length > 0 ? (
                    <div className="mt-2 border-t border-dashed border-line-strong pt-5">
                      <p className="text-[10px] font-extrabold uppercase tracking-[0.26em] text-faint">You may also like</p>
                      <ul className="mt-3 space-y-3">
                        {recos.map((p) => (
                          <li key={p.id}>
                            <Link
                              href={`/product/${p.slug}`}
                              onClick={() => setCartOpen(false)}
                              className="group flex items-center gap-3"
                            >
                              <div className="h-14 w-14 shrink-0 bg-stage">
                                <Image src={p.image} alt={p.name} width={56} height={56} className="blend-stage h-full w-full object-contain" />
                              </div>
                              <div className="min-w-0 flex-1">
                                <p className="truncate font-display text-sm uppercase leading-tight tracking-tight text-ink group-hover:text-sun">
                                  {p.name}
                                </p>
                                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-faint">{p.gender}</p>
                              </div>
                              <span className="text-sm font-bold text-ink">{formatINR(p.price)}</span>
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null}
                </ul>

                <div className="border-t border-line px-6 py-6">
                  <div className="mb-1.5 flex items-center justify-between text-sm text-ink-soft">
                    <span className="uppercase tracking-[0.18em]">Subtotal</span>
                    <span>{formatINR(totals.subtotal)}</span>
                  </div>
                  {totals.discount > 0 ? (
                    <div className="mb-1.5 flex items-center justify-between text-sm text-sun">
                      <span className="uppercase tracking-[0.18em]">Discount</span>
                      <span>−{formatINR(totals.discount)}</span>
                    </div>
                  ) : null}
                  <div className="mb-1.5 flex items-center justify-between text-sm font-bold text-ink">
                    <span className="uppercase tracking-[0.18em]">Total</span>
                    <span>{formatINR(totals.total)}</span>
                  </div>
                  <p className="mb-5 text-[11px] leading-relaxed text-faint">
                    Shipping is coordinated after you place your order — no hidden charges, no online payment here.
                    Prefer to talk?{" "}
                    <a
                      href={`https://wa.me/${brand.phoneHref.replace("tel:+", "")}`}
                      target="_blank"
                      rel="noreferrer"
                      className="text-sun underline underline-offset-2"
                    >
                      Chat with us
                    </a>
                  </p>
                  <Link
                    href="/checkout"
                    onClick={() => setCartOpen(false)}
                    className="group flex w-full items-center justify-center gap-3 bg-sun py-4 text-[11px] font-extrabold uppercase tracking-[0.24em] text-white transition-colors hover:bg-sun-deep"
                  >
                    Checkout
                    <span className="text-base transition-transform duration-300 group-hover:translate-x-1.5">→</span>
                  </Link>
                  <Link
                    href="/cart"
                    onClick={() => setCartOpen(false)}
                    className="mt-2 block w-full py-2 text-center text-[10px] font-bold uppercase tracking-[0.28em] text-ink-soft underline-offset-4 hover:text-ink hover:underline"
                  >
                    View cart
                  </Link>
                </div>
              </>
            )}
          </motion.aside>
        </div>
      ) : null}
    </AnimatePresence>
  );
}