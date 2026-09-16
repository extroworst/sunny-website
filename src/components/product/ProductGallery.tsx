"use client";

import Image from "next/image";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type TouchEvent as ReactTouchEvent,
} from "react";
import { AnimatePresence, motion, useReducedMotionConfig } from "motion/react";
import { ChevronLeft, ChevronRight, X, ZoomIn } from "lucide-react";
import { cn } from "@/lib/cn";
import { stopScroll, startScroll } from "@/lib/scroll";

type Props = {
  images: string[];
  name: string;
  badge?: string | null;
  saleLabel?: string | null;
};

/**
 * Scroll-snap product gallery.
 * Mobile: native horizontal swipe with snap + dots/counter.
 * Desktop: thumbs + prev/next. Zoom via lightbox (pinch / double-tap).
 * touch-action: pan-x keeps vertical page scroll free.
 */
export function ProductGallery({ images, name, badge, saleLabel }: Props) {
  const reduce = useReducedMotionConfig();
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [lightbox, setLightbox] = useState(false);
  const count = images.length;
  const syncing = useRef(false);

  const goTo = useCallback(
    (index: number, behavior: ScrollBehavior = "smooth") => {
      if (count < 1) return;
      const next = ((index % count) + count) % count;
      setActive(next);
      const el = scrollerRef.current;
      if (!el) return;
      const slide = el.children[next] as HTMLElement | undefined;
      if (!slide) return;
      syncing.current = true;
      el.scrollTo({ left: slide.offsetLeft, behavior: reduce ? "auto" : behavior });
      window.setTimeout(() => {
        syncing.current = false;
      }, behavior === "smooth" ? 420 : 40);
    },
    [count, reduce]
  );

  useEffect(() => {
    const el = scrollerRef.current;
    if (!el || count < 2) return;
    const onScroll = () => {
      if (syncing.current) return;
      const w = el.clientWidth || 1;
      const i = Math.round(el.scrollLeft / w);
      setActive(Math.max(0, Math.min(count - 1, i)));
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => el.removeEventListener("scroll", onScroll);
  }, [count]);

  useEffect(() => {
    if (!lightbox) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setLightbox(false);
      if (e.key === "ArrowRight") goTo(active + 1);
      if (e.key === "ArrowLeft") goTo(active - 1);
    }
    window.addEventListener("keydown", onKey);
    stopScroll();
    return () => {
      window.removeEventListener("keydown", onKey);
      startScroll();
    };
  }, [lightbox, active, goTo]);

  return (
    <div className="min-w-0">
      <div className="relative overflow-hidden bg-stage">
        <div
          ref={scrollerRef}
          className="flex aspect-square touch-pan-x snap-x snap-mandatory overflow-x-auto overflow-y-hidden overscroll-x-contain scroll-smooth no-scrollbar lg:aspect-[4/3]"
          style={{ WebkitOverflowScrolling: "touch" }}
          role="region"
          aria-roledescription="carousel"
          aria-label={`${name} images`}
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") {
              e.preventDefault();
              goTo(active + 1);
            } else if (e.key === "ArrowLeft") {
              e.preventDefault();
              goTo(active - 1);
            }
          }}
        >
          {images.map((src, i) => (
            <div
              key={src}
              className="relative h-full w-full shrink-0 snap-center snap-always"
              aria-hidden={i !== active}
            >
              <button
                type="button"
                onClick={() => setLightbox(true)}
                aria-label={`Zoom ${name} image ${i + 1}`}
                className="absolute inset-0 z-[1] cursor-zoom-in"
              />
              <Image
                src={src}
                alt={`${name} — image ${i + 1} of ${count}`}
                fill
                priority={i === 0}
                sizes="(max-width: 1024px) 100vw, 62vw"
                className="pointer-events-none blend-stage object-contain p-6 sm:p-10"
                draggable={false}
              />
            </div>
          ))}
        </div>

        {badge ? (
          <span
            className={cn(
              "pointer-events-none absolute left-0 top-0 z-[2] px-4 py-2 text-[10px] font-extrabold uppercase tracking-[0.28em] text-white",
              badge === "New" ? "bg-sun" : "bg-ink"
            )}
          >
            {badge}
          </span>
        ) : null}
        {saleLabel ? (
          <span className="pointer-events-none absolute left-0 top-11 z-[2] bg-sun px-4 py-2 text-[10px] font-extrabold uppercase tracking-[0.28em] text-white">
            {saleLabel}
          </span>
        ) : null}

        {count > 1 ? (
          <>
            <div className="pointer-events-none absolute inset-x-0 top-1/2 z-[2] flex -translate-y-1/2 justify-between px-2 sm:px-3">
              <button
                type="button"
                onClick={() => goTo(active - 1)}
                aria-label="Previous image"
                className="pointer-events-auto flex h-11 w-11 items-center justify-center rounded-full border border-ink/15 bg-fog/80 text-ink backdrop-blur-sm transition-colors hover:border-ink hover:bg-fog"
              >
                <ChevronLeft className="h-5 w-5" strokeWidth={1.7} />
              </button>
              <button
                type="button"
                onClick={() => goTo(active + 1)}
                aria-label="Next image"
                className="pointer-events-auto flex h-11 w-11 items-center justify-center rounded-full border border-ink/15 bg-fog/80 text-ink backdrop-blur-sm transition-colors hover:border-ink hover:bg-fog"
              >
                <ChevronRight className="h-5 w-5" strokeWidth={1.7} />
              </button>
            </div>

            <div className="pointer-events-none absolute bottom-3 left-1/2 z-[2] flex -translate-x-1/2 items-center gap-2">
              <span className="rounded-full bg-fog/85 px-3 py-1 text-[10px] font-extrabold uppercase tracking-[0.2em] text-ink backdrop-blur-sm">
                {active + 1} / {count}
              </span>
              <div className="flex gap-1.5" aria-hidden>
                {images.map((_, i) => (
                  <span
                    key={i}
                    className={cn(
                      "h-1.5 w-1.5 rounded-full transition-colors",
                      i === active ? "bg-sun" : "bg-ink/25"
                    )}
                  />
                ))}
              </div>
            </div>
          </>
        ) : null}

        <button
          type="button"
          onClick={() => setLightbox(true)}
          aria-label="Open zoom viewer"
          className="absolute right-3 top-3 z-[2] flex h-10 w-10 items-center justify-center rounded-full border border-ink/15 bg-fog/80 text-ink backdrop-blur-sm transition-colors hover:border-ink"
        >
          <ZoomIn className="h-4 w-4" strokeWidth={1.7} />
        </button>
      </div>

      {count > 1 ? (
        <div
          className="mt-3 flex gap-2.5 overflow-x-auto pb-1 no-scrollbar"
          role="tablist"
          aria-label="Image thumbnails"
        >
          {images.map((src, i) => (
            <button
              key={src}
              type="button"
              role="tab"
              aria-selected={active === i}
              aria-label={`View image ${i + 1}`}
              onClick={() => goTo(i)}
              className={cn(
                "relative aspect-square w-[4.5rem] shrink-0 overflow-hidden bg-stage transition-all sm:w-24",
                active === i
                  ? "ring-2 ring-sun ring-offset-2 ring-offset-fog"
                  : "opacity-65 hover:opacity-100"
              )}
            >
              <Image src={src} alt="" fill sizes="96px" className="blend-stage object-contain p-2" />
            </button>
          ))}
        </div>
      ) : null}

      <Lightbox
        open={lightbox}
        onClose={() => setLightbox(false)}
        images={images}
        active={active}
        onChange={goTo}
        name={name}
      />
    </div>
  );
}

function Lightbox({
  open,
  onClose,
  images,
  active,
  onChange,
  name,
}: {
  open: boolean;
  onClose: () => void;
  images: string[];
  active: number;
  onChange: (i: number) => void;
  name: string;
}) {
  const [scale, setScale] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const pinchRef = useRef<{ dist: number; scale: number } | null>(null);
  const dragRef = useRef<{ x: number; y: number; ox: number; oy: number } | null>(null);
  const lastTap = useRef(0);
  const count = images.length;
  const src = images[active] ?? images[0];

  useEffect(() => {
    if (!open) {
      setScale(1);
      setOffset({ x: 0, y: 0 });
    }
  }, [open, active]);

  function onPointerDown(e: ReactPointerEvent) {
    if (e.pointerType === "touch") return;
    if (scale <= 1) return;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    dragRef.current = { x: e.clientX, y: e.clientY, ox: offset.x, oy: offset.y };
  }

  function onPointerMove(e: ReactPointerEvent) {
    const d = dragRef.current;
    if (!d) return;
    setOffset({ x: d.ox + (e.clientX - d.x), y: d.oy + (e.clientY - d.y) });
  }

  function onPointerUp() {
    dragRef.current = null;
  }

  function onTouchStart(e: ReactTouchEvent) {
    if (e.touches.length === 2) {
      const a = e.touches[0];
      const b = e.touches[1];
      pinchRef.current = {
        dist: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY),
        scale,
      };
      return;
    }
    const now = Date.now();
    if (now - lastTap.current < 280) {
      if (scale > 1) {
        setScale(1);
        setOffset({ x: 0, y: 0 });
      } else {
        setScale(2.4);
      }
      lastTap.current = 0;
    } else {
      lastTap.current = now;
    }
    if (scale > 1 && e.touches.length === 1) {
      const t = e.touches[0];
      dragRef.current = { x: t.clientX, y: t.clientY, ox: offset.x, oy: offset.y };
    }
  }

  function onTouchMove(e: ReactTouchEvent) {
    if (e.touches.length === 2 && pinchRef.current) {
      const a = e.touches[0];
      const b = e.touches[1];
      const dist = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
      const next = Math.min(4, Math.max(1, (pinchRef.current.scale * dist) / pinchRef.current.dist));
      setScale(next);
      if (next <= 1) setOffset({ x: 0, y: 0 });
      return;
    }
    const d = dragRef.current;
    if (d && e.touches.length === 1 && scale > 1) {
      const t = e.touches[0];
      setOffset({ x: d.ox + (t.clientX - d.x), y: d.oy + (t.clientY - d.y) });
    }
  }

  function onTouchEnd() {
    pinchRef.current = null;
    dragRef.current = null;
    if (scale < 1.05) {
      setScale(1);
      setOffset({ x: 0, y: 0 });
    }
  }

  return (
    <AnimatePresence>
      {open ? (
        <div
          className="fixed inset-0 z-[90] flex items-center justify-center bg-ink/95"
          role="dialog"
          aria-modal="true"
          aria-label={`${name} image viewer`}
        >
          <button
            type="button"
            onClick={onClose}
            aria-label="Close image viewer"
            className="absolute right-4 top-[max(1rem,env(safe-area-inset-top))] z-[2] flex h-12 w-12 items-center justify-center rounded-full border border-fog/25 text-fog transition-colors hover:border-fog"
          >
            <X className="h-6 w-6" strokeWidth={1.6} />
          </button>

          {count > 1 ? (
            <>
              <button
                type="button"
                onClick={() => onChange(active - 1)}
                aria-label="Previous image"
                className="absolute left-3 top-1/2 z-[2] flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-fog/25 text-fog sm:left-6"
              >
                <ChevronLeft className="h-6 w-6" strokeWidth={1.6} />
              </button>
              <button
                type="button"
                onClick={() => onChange(active + 1)}
                aria-label="Next image"
                className="absolute right-3 top-1/2 z-[2] flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-fog/25 text-fog sm:right-6"
              >
                <ChevronRight className="h-6 w-6" strokeWidth={1.6} />
              </button>
            </>
          ) : null}

          <div
            className="relative h-[78vh] w-[90vw] touch-none overflow-hidden"
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
            onTouchStart={onTouchStart}
            onTouchMove={onTouchMove}
            onTouchEnd={onTouchEnd}
            onDoubleClick={() => {
              if (scale > 1) {
                setScale(1);
                setOffset({ x: 0, y: 0 });
              } else {
                setScale(2.4);
              }
            }}
          >
            <motion.div
              key={src}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.25 }}
              className="absolute inset-0"
              style={{
                transform: `translate3d(${offset.x}px, ${offset.y}px, 0) scale(${scale})`,
                transformOrigin: "center center",
              }}
            >
              <Image
                src={src}
                alt={`${name} — image ${active + 1} of ${count}`}
                fill
                sizes="90vw"
                priority
                quality={90}
                className="object-contain"
                draggable={false}
              />
            </motion.div>
          </div>

          <p className="absolute bottom-[max(1.25rem,env(safe-area-inset-bottom))] left-1/2 -translate-x-1/2 text-[10px] font-extrabold uppercase tracking-[0.3em] text-fog/70">
            {String(active + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}
            <span className="ml-3 text-fog/40">Pinch or double-tap to zoom</span>
          </p>
        </div>
      ) : null}
    </AnimatePresence>
  );
}
