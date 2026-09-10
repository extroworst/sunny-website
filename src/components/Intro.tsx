"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotionConfig } from "motion/react";

export function Intro() {
  const [done, setDone] = useState(false);
  const [hidden, setHidden] = useState(false);
  const reduce = useReducedMotionConfig();

  useEffect(() => {
    const t1 = setTimeout(() => setDone(true), 1100);
    const t2 = setTimeout(() => setHidden(true), 1500);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, []);

  if (hidden) return null;

  return (
    <AnimatePresence>
      {!done && !reduce ? (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5, ease: "easeInOut" }}
          className="fixed inset-0 z-[300] flex flex-col items-center justify-center bg-night"
          aria-hidden
        >
          <div className="overflow-hidden">
            <motion.p
              initial={{ y: "110%" }}
              animate={{ y: 0 }}
              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              className="font-display text-[13vw] uppercase leading-none tracking-tight text-fog sm:text-[10vw] lg:text-[7vw]"
            >
              Sunny<span className="text-sun">.</span>
            </motion.p>
          </div>
          <div className="mt-4 h-px w-40 overflow-hidden bg-ink-soft">
            <motion.div
              initial={{ x: "-100%" }}
              animate={{ x: "100%" }}
              transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
              className="h-full w-full bg-sun"
            />
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}