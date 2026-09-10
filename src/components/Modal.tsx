"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotionConfig } from "motion/react";
import { cn } from "@/lib/cn";
import { stopScroll, startScroll } from "@/lib/scroll";

type ModalProps = {
  open: boolean;
  onClose: () => void;
  label: string;
  children: ReactNode;
  side?: "right" | "bottom" | "center";
  className?: string;
};

/**
 * Accessible, motion-light modal/drawer base used across search, quick-add,
 * size guide and cart surfaces. Handles Escape, backdrop click, scroll lock,
 * focus trap (basic) and restores focus on close.
 */
export function Modal({
  open,
  onClose,
  label,
  children,
  side = "right",
  className,
}: ModalProps) {
  const reduce = useReducedMotionConfig();
  const panelRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (open) {
      triggerRef.current = document.activeElement as HTMLElement | null;
      const raf = requestAnimationFrame(() => panelRef.current?.focus());
      return () => cancelAnimationFrame(raf);
    }
    return;
  }, [open]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (!open) return;
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      }
      // basic focus containment
      const panel = panelRef.current;
      if (!panel || e.key !== "Tab") return;
      const focusables = Array.from(
        panel.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])'
        )
      ).filter((el) => !el.hasAttribute("hidden"));
      if (focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  useEffect(() => {
    if (!open) return;
    stopScroll();
    return () => {
      startScroll();
      triggerRef.current?.focus();
    };
  }, [open]);

  const panelMotion =
    side === "right"
      ? { initial: { x: "100%" }, animate: { x: 0 }, exit: reduce ? { x: "100%" } : { x: "100%" } }
      : side === "bottom"
        ? { initial: { y: "100%" }, animate: { y: 0 }, exit: reduce ? { y: "100%" } : { y: "100%" } }
        : { initial: { opacity: 0, y: 24 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: 24 } };

  const panelCls =
    side === "right"
      ? "absolute inset-y-0 right-0 flex w-full max-w-[440px] flex-col bg-fog shadow-2xl"
      : side === "bottom"
        ? "absolute inset-x-0 bottom-0 mx-auto flex max-h-[90vh] w-full max-w-[520px] flex-col rounded-t-xl bg-fog shadow-2xl"
        : "absolute inset-0 m-auto flex h-fit max-h-[90vh] w-[calc(100%-2rem)] max-w-[640px] flex-col bg-fog shadow-2xl";

  return (
    <AnimatePresence>
      {open ? (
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
            ref={panelRef}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-label={label}
            {...panelMotion}
            transition={{ type: "tween", duration: 0.38, ease: [0.32, 0.72, 0, 1] }}
            className={cn(panelCls, "outline-none", className)}
          >
            {children}
          </motion.div>
        </div>
      ) : null}
    </AnimatePresence>
  );
}
