"use client";

import { useEffect, useState } from "react";
import { motion, useMotionValue, useReducedMotionConfig, useSpring } from "motion/react";

const FINE = "(hover: hover) and (pointer: fine)";

export function Cursor() {
  const [enabled, setEnabled] = useState(false);
  const [label, setLabel] = useState("");
  const [active, setActive] = useState(false);
  const [pressed, setPressed] = useState(false);
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const ringX = useSpring(x, { stiffness: 350, damping: 32, mass: 0.6 });
  const ringY = useSpring(y, { stiffness: 350, damping: 32, mass: 0.6 });
  const reduce = useReducedMotionConfig();

  useEffect(() => {
    if (window.matchMedia(FINE).matches === false || reduce) return;
    const raf = requestAnimationFrame(() => setEnabled(true));
    document.documentElement.classList.add("has-cursor");

    const onMove = (e: MouseEvent) => {
      x.set(e.clientX);
      y.set(e.clientY);
    };
    const onOver = (e: MouseEvent) => {
      const target = (e.target as HTMLElement).closest?.("[data-cursor]");
      if (target) {
        setLabel(target.getAttribute("data-cursor") || "View");
        setActive(true);
      } else {
        setLabel("");
        setActive(false);
      }
    };
    const onDown = () => setPressed(true);
    const onUp = () => setPressed(false);

    window.addEventListener("mousemove", onMove, { passive: true });
    window.addEventListener("mouseover", onOver, { passive: true });
    window.addEventListener("mousedown", onDown);
    window.addEventListener("mouseup", onUp);
    return () => {
      cancelAnimationFrame(raf);
      document.documentElement.classList.remove("has-cursor");
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseover", onOver);
      window.removeEventListener("mousedown", onDown);
      window.removeEventListener("mouseup", onUp);
    };
  }, [x, y, reduce]);

  if (!enabled) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-[200]" aria-hidden>
      <motion.div
        className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-full bg-sun ${pressed ? "h-3 w-3" : "h-2 w-2"}`}
        style={{ x, y }}
      />
      <motion.div
        className={`absolute flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border ${active ? "border-transparent bg-ink/90" : "border-ink/40"} transition-[width,height] duration-300`}
        style={{ x: ringX, y: ringY, width: active ? 92 : 36, height: active ? 92 : 36 }}
      >
        <span
          className={`font-sans text-[10px] font-bold uppercase tracking-[0.22em] text-fog transition-opacity duration-200 ${active ? "opacity-100" : "opacity-0"}`}
        >
          {label}
        </span>
      </motion.div>
    </div>
  );
}