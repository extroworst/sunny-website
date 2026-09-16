"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SCROLL_EVENTS } from "@/lib/scroll";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export function SmoothScroll() {
  useEffect(() => {
    // Native touch scrolling on phones — Lenis + horizontal rails fight over
    // vertical gestures (notably “Built to Move”). Keep Lenis for fine pointers only.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (window.matchMedia("(pointer: coarse)").matches) return;
    const lenis = new Lenis({
      lerp: 0.09,
      wheelMultiplier: 1,
      touchMultiplier: 1.4,
    });

    lenis.on("scroll", ScrollTrigger.update);

    const onStop = () => lenis.stop();
    const onStart = () => lenis.start();
    window.addEventListener(SCROLL_EVENTS.STOP, onStop);
    window.addEventListener(SCROLL_EVENTS.START, onStart);

    const raf = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(raf);
      window.removeEventListener(SCROLL_EVENTS.STOP, onStop);
      window.removeEventListener(SCROLL_EVENTS.START, onStart);
      lenis.destroy();
    };
  }, []);

  return null;
}