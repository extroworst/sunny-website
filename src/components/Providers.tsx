"use client";

import { MotionConfig } from "motion/react";
import { StoreProvider } from "@/lib/cart";
import { AuthProvider } from "@/lib/auth";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <MotionConfig reducedMotion="never">
      <StoreProvider>
        <AuthProvider>{children}</AuthProvider>
      </StoreProvider>
    </MotionConfig>
  );
}