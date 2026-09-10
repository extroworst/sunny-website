"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotionConfig } from "motion/react";
import {
  ChevronLeft,
  ChevronRight,
  Eye,
  Heart,
  Minus,
  Plus,
  ShieldCheck,
  Truck,
  X,
} from "lucide-react";
import { cn } from "@/lib/cn";
import { formatINR, formatSize, formatSizeList, formatColor, discountPct } from "@/lib/format";
import { useStore } from "@/lib/cart";
import { slugify } from "@/lib/products";
import { stopScroll, startScroll } from "@/lib/scroll";
import { Modal } from "@/components/Modal";
import { SizeGuide } from "@/components/product/SizeGuide";
import type { Product } from "@/lib/data.gen";

const HELP_PHONE = "+91 98164 22782";
const WHATSAPP = `https://wa.me/919816422782`;

function validatePin(pin: string): boolean {
  return /^[1-9][0-9]{5}$/.test(pin);
}

export function ProductView({ product }: { product: Product }) {
  const add = useStore((s) => s.add);
  const setCartOpen = useStore((s) => s.setCartOpen);
  const toggleWishlist = useStore((s) => s.toggleWishlist);
  const isWishlisted = useStore((s) => s.isWishlisted);
  const recordRecentlyViewed = useStore((s) => s.recordRecentlyViewed);
  const router = useRouter();
  const reduce = useReducedMotionConfig();

  const [active, setActive] = useState(0);
  const [size, setSize] = useState(product.sizes[0] ?? "");
  const [qty, setQty] = useState(1);
  const [guideOpen, setGuideOpen] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [pin, setPin] = useState("");
  const [pinState, setPinState] = useState<"idle" | "invalid" | "ok">("idle");

  const [flying, setFlying] = useState(false);
  const [flyFrom, setFlyFrom] = useState<{ x: number; y: number } | null>(null);
  const [flyTo, setFlyTo] = useState<{ x: number; y: number } | null>(null);

  const image = product.images[active] ?? product.image;
  const loved = isWishlisted(product.id);
  const salePct = discountPct(product.mrp ?? 0, product.price);
  const hasSale = salePct > 0;

  useEffect(() => {
    let cancelled = false;
    let raf = 0;
    raf = requestAnimationFrame(() => {
      raf = requestAnimationFrame(() => {
        if (cancelled) return;
        recordRecentlyViewed(product.id);
      });
    });
    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
    };
  }, [product.id, recordRecentlyViewed]);

  function fly(e: React.MouseEvent<HTMLButtonElement>, openDrawer: boolean) {
    const src = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const dst = document.getElementById("cart-btn")?.getBoundingClientRect();
    setFlyFrom({ x: src.left + src.width / 2, y: src.top + src.height / 2 });
    setFlyTo(dst ? { x: dst.left + dst.width / 2, y: dst.top + dst.height / 2 } : { x: 40, y: 40 });
    add(product, { size, qty });
    setFlying(true);
    window.setTimeout(() => {
      setFlying(false);
      setFlyFrom(null);
      setFlyTo(null);
      if (openDrawer) setCartOpen(true);
    }, 760);
  }

  function handleAdd(e: React.MouseEvent<HTMLButtonElement>) {
    fly(e, true);
  }

  function handleBuyNow(e: React.MouseEvent<HTMLButtonElement>) {
    fly(e, false);
    window.setTimeout(() => router.push("/checkout"), 700);
  }

  // Lightbox keyboard controls
  useEffect(() => {
    if (!lightboxOpen) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setLightboxOpen(false);
      if (e.key === "ArrowRight") setActive((i) => (i + 1) % product.images.length);
      if (e.key === "ArrowLeft") setActive((i) => (i - 1 + product.images.length) % product.images.length);
    }
    window.addEventListener("keydown", onKey);
    stopScroll();
    return () => {
      window.removeEventListener("keydown", onKey);
      startScroll();
    };
  }, [lightboxOpen, product.images.length]);

  const checkPin = useCallback(() => {
    if (validatePin(pin)) setPinState("ok");
    else setPinState("invalid");
  }, [pin]);

  const sizeRange = formatSizeList(product.sizes);
  const imageCount = product.images.length;

  return (
    <div className="mx-auto w-full max-w-[1500px] px-6 pb-36 pt-8 sm:px-8 lg:px-14 lg:pb-24">
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2.5 text-[10px] font-extrabold uppercase tracking-[0.22em] text-faint">
        <Link href="/" className="hover:text-ink">Home</Link>
        <span aria-hidden>/</span>
        <Link href={`/shop?gender=${product.gender.toLowerCase()}`} className="hover:text-ink">
          {product.gender}
        </Link>
        <span aria-hidden>/</span>
        <Link
          href={`/shop?type=${product.type.includes("School") ? "school-shoes" : slugify(product.type)}`}
          className="hover:text-ink"
        >
          {product.type}
        </Link>
        <span aria-hidden>/</span>
        <span className="truncate text-ink">{product.name}</span>
      </nav>

      <div className="mt-8 grid gap-12 lg:grid-cols-12 lg:gap-10">
        {/* Gallery */}
        <div className="min-w-0 lg:col-span-8">
          <div className="relative aspect-square overflow-hidden bg-stage lg:aspect-[4/3]">
            <button
              type="button"
              onClick={() => setLightboxOpen(true)}
              aria-label={`Open image viewer for ${product.name}`}
              className="absolute inset-0 z-[1] block cursor-zoom-in"
            />
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.div
                key={image}
                initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 1.04 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                className="absolute inset-0 pointer-events-none"
              >
                <Image
                  src={image}
                  alt={product.name}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 62vw"
                  className="blend-stage object-contain p-6 sm:p-10"
                />
              </motion.div>
            </AnimatePresence>

            {product.badge ? (
              <span
                className={cn(
                  "absolute left-0 top-0 z-[2] px-4 py-2 text-[10px] font-extrabold uppercase tracking-[0.28em] text-white",
                  product.badge === "New" ? "bg-sun" : "bg-ink"
                )}
              >
                {product.badge}
              </span>
            ) : null}
            {hasSale ? (
              <span className="absolute left-0 top-11 z-[2] bg-sun px-4 py-2 text-[10px] font-extrabold uppercase tracking-[0.28em] text-white">
                {salePct}% off
              </span>
            ) : null}
            {imageCount > 1 ? (
              <span className="absolute right-4 top-4 z-[2] flex items-center gap-1.5 text-[9px] font-extrabold uppercase tracking-[0.24em] text-ink-soft">
                <Eye className="h-3.5 w-3.5" strokeWidth={1.8} />
                {String(active + 1).padStart(2, "0")} / {String(imageCount).padStart(2, "0")}
              </span>
            ) : null}
          </div>

          {imageCount > 1 ? (
            <div className="mt-3 flex gap-3 overflow-x-auto pb-1 no-scrollbar">
              {product.images.map((src, i) => (
                <button
                  key={src}
                  type="button"
                  onClick={() => setActive(i)}
                  aria-label={`View image ${i + 1} of ${product.name}`}
                  aria-pressed={active === i}
                  className={cn(
                    "relative aspect-square w-20 shrink-0 overflow-hidden bg-stage transition-all sm:w-24",
                    active === i ? "ring-2 ring-sun ring-offset-2 ring-offset-fog" : "opacity-70 hover:opacity-100"
                  )}
                >
                  <Image src={src} alt="" fill sizes="96px" className="blend-stage object-contain p-2" />
                </button>
              ))}
            </div>
          ) : null}
        </div>

        {/* Purchase panel */}
        <div className="min-w-0 lg:col-span-4">
          <div className="lg:sticky lg:top-24">
            <p className="flex items-center gap-3 text-[10px] font-extrabold uppercase tracking-[0.28em] text-sun">
              <span className="h-px w-6 bg-sun" aria-hidden />
              {product.gender} / {product.type}
            </p>
            <div className="mt-3 flex items-start justify-between gap-4">
              <h1 className="font-display text-[clamp(2.6rem,5vw,4.4rem)] uppercase leading-[0.9] tracking-[-0.015em] text-ink">
                {product.name}
              </h1>
              <button
                type="button"
                onClick={() => toggleWishlist(product.id)}
                aria-label={loved ? "Remove from wishlist" : "Add to wishlist"}
                aria-pressed={loved}
                className={cn(
                  "mt-2 flex h-11 w-11 shrink-0 items-center justify-center rounded-full border transition-all",
                  loved ? "border-sun text-sun" : "border-line-strong text-ink hover:border-sun hover:text-sun"
                )}
              >
                <Heart className="h-5 w-5" strokeWidth={1.8} fill={loved ? "currentColor" : "none"} />
              </button>
            </div>

            <p className="mt-6 text-[15px] leading-relaxed text-ink-soft">{product.description}</p>

            <div className="mt-7 border-y border-line py-5">
              <div className="flex items-baseline gap-3">
                <p className="font-display text-4xl tracking-tight text-ink">{formatINR(product.price)}</p>
                {hasSale && product.mrp ? (
                  <>
                    <p className="font-display text-xl tracking-tight text-faint line-through">{formatINR(product.mrp)}</p>
                    <p className="bg-sun px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-[0.18em] text-white">
                      {salePct}% off
                    </p>
                  </>
                ) : null}
              </div>
              <p className="mt-1 text-[10px] font-bold uppercase tracking-[0.24em] text-faint">
                MRP incl. all taxes
              </p>
            </div>

            {/* Colourways */}
            {product.colors.length ? (
              <div className="mt-7">
                <p className="text-[10px] font-extrabold uppercase tracking-[0.26em] text-faint">Colourways</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {product.colors.map((c) => (
                    <span
                      key={c}
                      className="border border-line-strong bg-ink/[0.03] px-3.5 py-2 text-[12px] font-bold uppercase tracking-[0.12em] text-ink"
                    >
                      {formatColor(c)}
                    </span>
                  ))}
                </div>
              </div>
            ) : null}

            {/* Size */}
            {product.sizes.length ? (
              <div className="mt-7">
                <div className="flex items-center justify-between gap-4">
                  <p className="text-[10px] font-extrabold uppercase tracking-[0.26em] text-faint">
                    Select size (UK)
                  </p>
                  <button
                    type="button"
                    onClick={() => setGuideOpen(true)}
                    className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-[0.12em] text-sun underline underline-offset-2"
                  >
                    Size guide
                  </button>
                </div>
                <p className="mt-2 text-[13px] font-bold text-ink">
                  <span className="sr-only">Selected size</span>
                  {formatSize(size)}
                </p>
                <div className="mt-2 grid grid-cols-5 gap-2 sm:grid-cols-6 lg:grid-cols-5 xl:grid-cols-6">
                  {product.sizes.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setSize(s)}
                      aria-pressed={size === s}
                      className={cn(
                        "flex items-center justify-center border py-3 text-[12px] font-bold transition-all duration-200",
                        size === s
                          ? "border-ink bg-ink text-fog shadow-[4px_4px_0_0_var(--color-sun)]"
                          : "border-line-strong text-ink hover:border-ink"
                      )}
                    >
                      {formatSize(s)}
                    </button>
                  ))}
                </div>
              </div>
            ) : null}

            {/* Qty + actions */}
            <div className="mt-8 flex items-center gap-4">
              <div className="flex items-center border border-line-strong">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="flex h-12 w-12 items-center justify-center text-ink transition-colors hover:text-sun"
                >
                  <Minus className="h-4 w-4" strokeWidth={1.6} />
                </button>
                <span className="w-10 text-center font-display text-sm font-bold">{qty}</span>
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.min(20, q + 1))}
                  aria-label="Increase quantity"
                  className="flex h-12 w-12 items-center justify-center text-ink transition-colors hover:text-sun"
                >
                  <Plus className="h-4 w-4" strokeWidth={1.6} />
                </button>
              </div>
              <p className="text-[11px] leading-snug text-faint">
              {product.sizes.length
                ? `In stock — UK ${sizeRange} · dispatched from Himachal Pradesh`
                : "In stock — dispatched from Himachal Pradesh"}
              </p>
            </div>

            <div className="mt-5 flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={handleAdd}
                className="flex-1 border border-ink bg-transparent px-8 py-4 text-[11px] font-extrabold uppercase tracking-[0.24em] text-ink transition-colors hover:bg-ink hover:text-fog"
              >
                Add to bag
              </button>
              <button
                type="button"
                onClick={handleBuyNow}
                className="flex-1 bg-sun px-8 py-4 text-[11px] font-extrabold uppercase tracking-[0.24em] text-white transition-colors hover:bg-sun-deep"
              >
                Buy now
              </button>
            </div>

            {/* fly-to-cart clone */}
            <AnimatePresence>
              {flying && flyFrom && flyTo ? (
                <motion.div
                  initial={{ opacity: 1, scale: 1, x: flyFrom.x, y: flyFrom.y }}
                  animate={{ opacity: 0, scale: 0.12, x: flyTo.x, y: flyTo.y }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                  className="pointer-events-none fixed left-0 top-0 z-[150] h-16 w-16 -translate-x-1/2 -translate-y-1/2"
                  aria-hidden
                >
                  <Image src={product.image} alt="" width={64} height={64} className="blend-stage h-full w-full object-contain" />
                </motion.div>
              ) : null}
            </AnimatePresence>

            {/* PIN checker */}
            <div className="mt-6 border border-line-strong p-5">
              <p className="flex items-center gap-2 text-[10px] font-extrabold uppercase tracking-[0.26em] text-faint">
                <Truck className="h-4 w-4 text-sun" strokeWidth={1.8} />
                Check delivery
              </p>
              <div className="mt-3 flex gap-2">
                <input
                  type="tel"
                  inputMode="numeric"
                  maxLength={6}
                  value={pin}
                  onChange={(e) => {
                    setPin(e.target.value.replace(/\D/g, ""));
                    if (pinState === "invalid") setPinState("idle");
                  }}
                  onKeyDown={(e) => e.key === "Enter" && checkPin()}
                  placeholder="Enter 6-digit PIN code"
                  aria-label="Enter PIN code to check delivery"
                  className="min-w-0 flex-1 border border-line-strong bg-transparent px-4 py-3 text-[14px] tracking-[0.1em] text-ink outline-none placeholder:text-faint focus:border-ink"
                />
                <button
                  type="button"
                  onClick={checkPin}
                  className="border border-ink bg-ink px-5 py-3 text-[11px] font-extrabold uppercase tracking-[0.16em] text-fog transition-colors hover:bg-sun hover:border-sun"
                >
                  Check
                </button>
              </div>
              {pinState === "invalid" ? (
                <p className="mt-2.5 text-[12px] font-bold text-sun" role="alert">
                  Enter a valid 6-digit Indian PIN code.
                </p>
              ) : null}
              {pinState === "ok" ? (
                <div className="mt-2.5 flex items-start gap-2 border-t border-line pt-3">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-ink" strokeWidth={1.8} />
                  <p className="text-[12px] leading-relaxed text-ink-soft">
                    We deliver across India. Our team will confirm exact timelines and charges on WhatsApp once your
                    order is placed —{" "}
                    <a href={WHATSAPP} target="_blank" rel="noreferrer" className="text-sun underline underline-offset-2">
                      message {HELP_PHONE}
                    </a>
                    .
                  </p>
                </div>
              ) : null}
            </div>

            {/* Details */}
            <dl className="mt-8 border-t border-line">
              {[
                { dt: "Product code", dd: String(product.id) },
                { dt: "Size range", dd: `${formatSize(product.sizes[0] ?? "")} – ${formatSize(product.sizes[product.sizes.length - 1] ?? "")}` },
                { dt: "Made in", dd: "India" },
              ].map((row) => (
                <div key={row.dt} className="flex items-baseline justify-between gap-6 border-b border-line py-4 text-[13px]">
                  <dt className="text-faint">{row.dt}</dt>
                  <dd className="font-bold text-ink">{row.dd}</dd>
                </div>
              ))}
            </dl>

            {/* Accordions */}
            <AccordionSet />
          </div>
        </div>
      </div>

      {/* Sticky mobile buy bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line-strong bg-fog/95 px-4 py-3 backdrop-blur-md lg:hidden">
        <div className="flex items-center gap-3">
          <div className="min-w-0 flex-1">
            <p className="truncate font-display text-sm uppercase leading-none tracking-tight text-ink">{product.name}</p>
            <p className="mt-1 text-[11px] font-bold text-ink-soft">
              {formatINR(product.price)} {product.sizes.length ? `· ${formatSize(size)}` : ""}
            </p>
          </div>
          <button
            type="button"
            onClick={handleAdd}
            className="border border-ink px-5 py-3 text-[10px] font-extrabold uppercase tracking-[0.18em] text-ink"
          >
            Add to bag{" · "}
            <span className="sr-only"> add to bag</span>
          </button>
          <button
            type="button"
            onClick={handleBuyNow}
            className="bg-sun px-5 py-3 text-[10px] font-extrabold uppercase tracking-[0.18em] text-white"
          >
            Buy now
          </button>
        </div>
      </div>

      {/* Size guide */}
      <Modal open={guideOpen} onClose={() => setGuideOpen(false)} label="Size guide" side="bottom">
        <SizeGuide product={product} onClose={() => setGuideOpen(false)} />
      </Modal>

      {/* Lightbox */}
      <AnimatePresence>
        {lightboxOpen ? (
          <div className="fixed inset-0 z-[90] flex items-center justify-center bg-ink/95" role="dialog" aria-modal="true" aria-label={`${product.name} image viewer`}>
            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              aria-label="Close image viewer"
              className="absolute right-4 top-4 z-[1] flex h-12 w-12 items-center justify-center rounded-full border border-fog/25 text-fog transition-colors hover:border-fog"
            >
              <X className="h-6 w-6" strokeWidth={1.6} />
            </button>

            {imageCount > 1 ? (
              <>
                <button
                  type="button"
                  onClick={() => setActive((i) => (i - 1 + imageCount) % imageCount)}
                  aria-label="Previous image"
                  className="absolute left-3 top-1/2 z-[1] flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-fog/25 text-fog transition-colors hover:border-fog sm:left-6"
                >
                  <ChevronLeft className="h-6 w-6" strokeWidth={1.6} />
                </button>
                <button
                  type="button"
                  onClick={() => setActive((i) => (i + 1) % imageCount)}
                  aria-label="Next image"
                  className="absolute right-3 top-1/2 z-[1] flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-fog/25 text-fog transition-colors hover:border-fog sm:right-6"
                >
                  <ChevronRight className="h-6 w-6" strokeWidth={1.6} />
                </button>
              </>
            ) : null}

            <motion.div
              key={image}
              initial={{ opacity: 0, scale: 1.04 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3 }}
              className="relative h-[80vh] w-[80vw]"
            >
              <Image
                src={image}
                alt={`${product.name} — image ${active + 1} of ${imageCount}`}
                fill
                sizes="80vw"
                priority
                className="object-contain"
              />
            </motion.div>

            <p className="absolute bottom-5 left-1/2 -translate-x-1/2 text-[10px] font-extrabold uppercase tracking-[0.3em] text-fog/70">
              {String(active + 1).padStart(2, "0")} / {String(imageCount).padStart(2, "0")}
            </p>
          </div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

function AccordionSet() {
  const [open, setOpen] = useState<"shipping" | "returns" | "payments" | null>("shipping");

  return (
    <div className="mt-6 border-t border-line">
      <AccordionRow
        id="shipping"
        label="Shipping"
        open={open === "shipping"}
        onToggle={() => setOpen(open === "shipping" ? null : "shipping")}
      >
        <p>
          We coordinate deliveries personally. After your order is confirmed, our team will share your dispatch
          schedule and any shipping charges — orders leave our factory in Himachal Pradesh.
        </p>
        <Link href="/shipping" className="mt-2 inline-block text-[12px] font-extrabold uppercase tracking-[0.18em] text-sun">
          See shipping details →
        </Link>
      </AccordionRow>
      <AccordionRow
        id="returns"
        label="Returns"
        open={open === "returns"}
        onToggle={() => setOpen(open === "returns" ? null : "returns")}
      >
        <p>
          We stand behind every pair that ships from our factory. If something isn’t right, tell us — most queries
          are resolved within a day or two.
        </p>
        <Link href="/returns" className="mt-2 inline-block text-[12px] font-extrabold uppercase tracking-[0.18em] text-sun">
          See returns policy →
        </Link>
      </AccordionRow>
      <AccordionRow
        id="payments"
        label="Payments"
        open={open === "payments"}
        onToggle={() => setOpen(open === "payments" ? null : "payments")}
      >
        <p>
          Orders are confirmed over WhatsApp. Our team shares payment details (UPI / bank transfer) after you place
          an order —{" "}
          <a href={WHATSAPP} target="_blank" rel="noreferrer" className="text-sun underline underline-offset-2">
            {HELP_PHONE}
          </a>
          .
        </p>
      </AccordionRow>
    </div>
  );
}

function AccordionRow({
  id,
  label,
  open,
  onToggle,
  children,
}: {
  id: "shipping" | "returns" | "payments";
  label: string;
  open: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="border-b border-line">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        aria-controls={`acc-${id}`}
        className="flex w-full items-center justify-between py-4 text-[12px] font-extrabold uppercase tracking-[0.2em] text-ink transition-colors hover:text-sun"
      >
        {label}
        <span className={cn("text-faint transition-transform duration-300", open && "rotate-45 text-sun")} aria-hidden>
          +
        </span>
      </button>
      <AnimatePresence initial={false}>
        {open ? (
          <motion.div
            id={`acc-${id}`}
            key="content"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.32, 0.72, 0, 1] }}
            className="overflow-hidden"
          >
            <div className="pb-5 text-[13px] leading-relaxed text-ink-soft">{children}</div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}