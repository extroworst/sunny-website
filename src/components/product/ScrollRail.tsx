"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";

type ScrollRailProps = {
  children: ReactNode;
  className?: string;
  ariaLabel?: string;
  progress?: boolean;
};

/**
 * Isolated horizontal rail — native overflow-x scroll with snap.
 * The entire child (card) moves as one unit; never animates images alone.
 */
export function ScrollRail({
  children,
  className,
  ariaLabel = "Scrollable products",
  progress = true,
}: ScrollRailProps) {
  const ref = useRef<HTMLDivElement>(null);
  const gesture = useRef<{
    id: number;
    startX: number;
    startY: number;
    startLeft: number;
    active: boolean;
  } | null>(null);
  const [dragging, setDragging] = useState(false);
  const [pct, setPct] = useState(0);
  const [canScroll, setCanScroll] = useState(false);

  const update = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    setCanScroll(max > 1);
    setPct(max > 1 ? Math.min(1, Math.max(0, el.scrollLeft / max)) : 0);
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.addEventListener("scroll", update, { passive: true });
    const ro = new ResizeObserver(update);
    ro.observe(el);
    update();
    return () => {
      ro.disconnect();
      el.removeEventListener("scroll", update);
    };
  }, [update]);

  const end = useCallback(() => {
    gesture.current = null;
    setDragging(false);
  }, []);

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    gesture.current = {
      id: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      startLeft: ref.current?.scrollLeft ?? 0,
      active: false,
    };
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const g = gesture.current;
    if (!g || e.pointerType !== "mouse" || e.pointerId !== g.id) return;
    const dx = e.clientX - g.startX;
    const dy = e.clientY - g.startY;

    if (!g.active) {
      if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
      if (Math.abs(dy) > Math.abs(dx)) {
        gesture.current = null;
        setDragging(false);
        return;
      }
      g.active = true;
      setDragging(true);
      ref.current?.setPointerCapture?.(e.pointerId);
    }

    e.preventDefault();
    const el = ref.current;
    if (!el) return;
    el.scrollLeft = g.startLeft - dx;
  };

  const onPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (gesture.current?.id === e.pointerId) {
      if (ref.current?.hasPointerCapture?.(e.pointerId)) {
        ref.current.releasePointerCapture(e.pointerId);
      }
    }
    end();
  };

  return (
    <div className={cn("relative max-w-full overflow-x-clip", progress && canScroll && "pb-5")}>
      <div
        ref={ref}
        role="region"
        aria-label={ariaLabel}
        data-lenis-prevent-touch
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={end}
        onPointerLeave={() => {
          if (!gesture.current?.active) end();
        }}
        className={cn(
          /* gap-0: cards touch; callers may add a 1px divider via borders on slides */
          "horizontal-rail no-scrollbar flex max-w-full snap-x snap-mandatory gap-0 overflow-x-auto overscroll-x-contain",
          dragging && "dragging",
          className
        )}
      >
        {children}
      </div>

      {progress && canScroll ? (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-5 bottom-0 h-px bg-line sm:inset-x-8 lg:inset-x-12"
        >
          <div
            className="h-full bg-sun transition-[width] duration-150 ease-out"
            style={{ width: `${Math.round(pct * 100)}%` }}
          />
        </div>
      ) : null}
    </div>
  );
}
