"use client";

import Image from "next/image";
import Link from "next/link";
import { Minus, Plus, X, AlertTriangle } from "lucide-react";
import { useStore, validateCartLine } from "@/lib/cart";
import { getProductBySlug } from "@/lib/products";
import { calcTotals } from "@/lib/pricing";
import { formatINR, formatSize, formatColor } from "@/lib/format";
import { cn } from "@/lib/cn";

export function CartClient() {
  const lines = useStore((s) => s.lines);
  const updateQty = useStore((s) => s.updateQty);
  const remove = useStore((s) => s.remove);
  const editLine = useStore((s) => s.editLine);
  const totals = calcTotals(lines);
  const totalQty = lines.reduce((n, l) => n + l.qty, 0);

  if (lines.length === 0) {
    return (
      <div className="mx-auto flex w-full max-w-[1500px] flex-col items-center px-6 text-center">
        <p className="flex items-center gap-3 text-[10px] font-extrabold uppercase tracking-[0.3em] text-ink-soft">
          <span className="h-px w-8 bg-sun" aria-hidden />
          Your bag
        </p>
        <h1 className="mt-5 font-display text-[clamp(2.8rem,9vw,8rem)] uppercase leading-[0.85] tracking-[-0.02em] text-ink">
          Nothing
          <br />
          here yet<span className="text-sun">.</span>
        </h1>
        <p className="mt-6 max-w-sm text-[15px] leading-relaxed text-ink-soft">
          Every step starts with a pair. Explore the collection and find your favourites.
        </p>
        <Link
          href="/shop"
          className="mt-10 bg-ink px-9 py-4 text-[11px] font-extrabold uppercase tracking-[0.24em] text-fog transition-colors hover:bg-sun"
        >
          Shop the collection
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-[1500px] px-6 sm:px-8 lg:px-14">
      <p className="flex items-center gap-3 text-[10px] font-extrabold uppercase tracking-[0.3em] text-ink-soft">
        <span className="h-px w-8 bg-sun" aria-hidden />
        Your bag
      </p>
      <div className="mt-3 flex flex-wrap items-end justify-between gap-6">
        <h1 className="font-display text-[clamp(2.8rem,7vw,7rem)] uppercase leading-[0.85] tracking-[-0.02em] text-ink">
          Bag ({totalQty})
        </h1>
        <Link
          href="/shop"
          className="pb-2 text-[10px] font-extrabold uppercase tracking-[0.24em] text-ink-soft underline-offset-4 hover:text-sun hover:underline"
        >
          Continue shopping →
        </Link>
      </div>

      <div className="mt-10 grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <ul className="divide-y divide-line border-y border-line-strong">
            {lines.map((l) => {
              const check = validateCartLine(l);
              const product = getProductBySlug(l.slug);
              const sizes = product ? product.sizes : [];
              return (
                <li key={l.key} className="flex gap-5 py-7 sm:gap-8">
                  <Link
                    href={`/product/${l.slug}`}
                    className="relative block h-28 w-28 shrink-0 overflow-hidden bg-stage sm:h-32 sm:w-32"
                  >
                    <Image src={l.image} alt={l.name} fill sizes="128px" className="blend-stage object-contain p-2" />
                  </Link>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0">
                        <p className="text-[9px] font-extrabold uppercase tracking-[0.22em] text-faint">
                          {l.gender} / {l.type}
                        </p>
                        <h2 className="mt-1 font-display text-2xl uppercase leading-none tracking-tight text-ink">
                          {l.name}
                        </h2>
                        <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1">
                          <span className="text-[12px] font-bold uppercase tracking-[0.16em] text-ink-soft">
                            Size {formatSize(l.size)}
                          </span>
                          {l.color ? (
                            <span className="text-[12px] font-bold uppercase tracking-[0.16em] text-ink-soft">
                              {formatColor(l.color)}
                            </span>
                          ) : null}
                        </p>
                        {sizes.length > 1 ? (
                          <label className="mt-2 flex items-center gap-2 text-[10px] font-extrabold uppercase tracking-[0.14em] text-faint">
                            Edit size
                            <select
                              value={l.size}
                              onChange={(e) => editLine(l.key, { size: e.target.value })}
                              aria-label={`Change size of ${l.name}`}
                              className="border border-line-strong bg-paper px-2 py-1.5 text-[11px] font-bold text-ink outline-none focus:border-ink"
                            >
                              {sizes.map((s) => (
                                <option key={s} value={s}>
                                  {formatSize(s)}
                                </option>
                              ))}
                            </select>
                          </label>
                        ) : null}
                        {!check.valid ? (
                          <p className="mt-2 inline-flex items-center gap-1.5 border border-sun px-2 py-1 text-[10px] font-extrabold uppercase tracking-[0.14em] text-sun">
                            <AlertTriangle className="h-3 w-3" strokeWidth={2} />
                            {check.reason}
                          </p>
                        ) : null}
                      </div>
                      <button
                        type="button"
                        onClick={() => remove(l.key)}
                        aria-label={`Remove ${l.name}`}
                        className="shrink-0 p-1 text-faint transition-colors hover:text-sun"
                      >
                        <X className="h-4 w-4" strokeWidth={1.6} />
                      </button>
                    </div>
                    <div className="mt-auto flex items-center justify-between pt-4">
                      <div className="flex items-center border border-line-strong">
                        <button
                          type="button"
                          onClick={() => updateQty(l.key, l.qty - 1)}
                          aria-label={`Decrease quantity of ${l.name}`}
                          className="flex h-10 w-10 items-center justify-center text-ink transition-colors hover:text-sun"
                        >
                          <Minus className="h-3.5 w-3.5" strokeWidth={1.6} />
                        </button>
                        <span className="w-8 text-center font-display text-sm font-bold">{l.qty}</span>
                        <button
                          type="button"
                          onClick={() => updateQty(l.key, l.qty + 1)}
                          aria-label={`Increase quantity of ${l.name}`}
                          className="flex h-10 w-10 items-center justify-center text-ink transition-colors hover:text-sun"
                        >
                          <Plus className="h-3.5 w-3.5" strokeWidth={1.6} />
                        </button>
                      </div>
                      <p className="font-display text-2xl tracking-tight text-ink">{formatINR(l.price * l.qty)}</p>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>

        <aside className="lg:col-span-4">
          <div className="bg-paper p-8 lg:sticky lg:top-28">
            <h2 className="font-display text-2xl uppercase leading-none tracking-tight text-ink">Summary</h2>
            <dl className="mt-6 space-y-3 text-sm">
              <div className="flex justify-between">
                <dt className="text-ink-soft">Subtotal</dt>
                <dd className="font-bold text-ink">{formatINR(totals.subtotal)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-ink-soft">Shipping</dt>
                <dd className={cn("font-bold", totals.shipping > 0 ? "text-ink" : "text-ink-soft")}>
                  {totals.shipping > 0 ? formatINR(totals.shipping) : "To be coordinated"}
                </dd>
              </div>
              {totals.discount > 0 ? (
                <div className="flex justify-between">
                  <dt className="text-sun">Discount</dt>
                  <dd className="font-bold text-sun">−{formatINR(totals.discount)}</dd>
                </div>
              ) : null}
              <div className="flex justify-between border-t border-line pt-3">
                <dt className="font-semibold text-ink">Total</dt>
                <dd className="font-display text-2xl tracking-tight text-ink">{formatINR(totals.total)}</dd>
              </div>
            </dl>
            {lines.some((l) => !validateCartLine(l).valid) ? (
              <p className="mt-5 flex items-start gap-2 border border-sun p-3 text-[11px] font-bold leading-relaxed text-sun">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={2} />
                Some items need attention before checkout (shown above).
              </p>
            ) : null}
            <Link
              href="/checkout"
              className="mt-8 flex w-full items-center justify-center gap-3 bg-sun px-7 py-4 text-[11px] font-extrabold uppercase tracking-[0.24em] text-white transition-colors hover:bg-sun-deep"
            >
              Checkout <span aria-hidden>→</span>
            </Link>
            <p className="mt-4 text-center text-[11px] leading-relaxed text-faint">
              No payment is taken here — you&apos;ll confirm your order at checkout and our team coordinates the rest.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}