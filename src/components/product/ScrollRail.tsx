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
 * Shared horizontal product rail used by every carousel on the site.
 *
 * - The rail is a NATIVE `overflow-x: auto` scroll container, so its wide track
 *   is fully isolated from document layout — the page can never get wider
 *   because of a rail (SECTION → clipped rail → track).
 * - Touch: the rail uses `touch-action: pan-x pan-y` (both axes allowed), so
 *   the browser does its own axis-locking. A predominantly vertical swipe
 *   scrolls the page; a predominantly horizontal swipe moves the rail. Nothing
 *   calls preventDefault() unless the gesture is already horizontal (and then
 *   only for mouse drags).
 * - Mouse/trackpad: native horizontal scrolling keeps working (shift+wheel,
 *   trackpad pan). A small mouse "drag" is supported too; pointer capture is
 *   only taken AFTER horizontal intent has been established, and is released on
 *   pointerup / pointercancel / pointerleave so the page never gets locked.
 * - Optionally renders a thin scroll-progress indicator as a subtle affordance.
 */
export function ScrollRail({
  children,
  className,
  ariaLabel = "Scrollable product rail",
  progress = true,
}: ScrollRailProps) {
  const ref = useRef<HTMLDivElement>(null);
  const gesture = useRef<{ id: number; startX: number; startY: number; startLeft: number; active: boolean } | null>(null);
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
      // Primarily vertical → treat as page scroll, give the gesture back.
      if (Math.abs(dy) > Math.abs(dx)) {
        gesture.current = null;
        setDragging(false);
        return;
      }
      // Horizontal intent established → engage the drag, capture the pointer.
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
    <div className={cn("relative", progress && canScroll && "pb-6")}>
      <div
        ref={ref}
        role="region"
        aria-label={ariaLabel}
        data-cursor="drag"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={end}
        onPointerLeave={() => {
          // Leave only matters while uncaptured (e.g. pointer released off-rail).
          if (!gesture.current?.active) end();
        }}
        className={cn(
          "horizontal-rail no-scrollbar flex snap-x snap-mandatory gap-6 overflow-x-auto",
          dragging && "dragging",
          className
        )}
      >
        {children}
      </div>

      {progress && canScroll ? (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-6 bottom-0 h-[2px] bg-line sm:inset-x-10 lg:inset-x-14"
        >
          <div
            className="h-full bg-sun/70 transition-[width] duration-150 ease-out"
            style={{ width: `${Math.round(pct * 100)}%` }}
          />
        </div>
      ) : null}
    </div>
  );
}