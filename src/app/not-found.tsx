import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export const metadata: Metadata = {
  title: "Page not found — Sunny Footwear",
};

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-fog px-6 pb-24 pt-28 text-center">
      <p className="flex items-center gap-3 text-[10px] font-extrabold uppercase tracking-[0.3em] text-ink-soft">
        <span className="h-px w-8 bg-sun" aria-hidden />
        Error 404
      </p>
      <h1 className="mt-5 font-display text-[clamp(3.4rem,13vw,12rem)] uppercase leading-[0.85] tracking-[-0.03em] text-ink">
        Looks like this
        <br />
        move took you
        <br />
        somewhere else<span className="text-sun">.</span>
      </h1>
      <p className="mt-8 max-w-md text-[15px] leading-relaxed text-ink-soft">
        The page you&apos;re after isn&apos;t here — but there&apos;s plenty of great footwear waiting for your next step.
      </p>
      <Link
        href="/"
        className="mt-10 inline-flex items-center gap-2.5 bg-ink px-9 py-4 text-[11px] font-extrabold uppercase tracking-[0.24em] text-fog transition-colors hover:bg-sun"
      >
        <ArrowLeft className="h-4 w-4" strokeWidth={1.8} /> Back to sunny
      </Link>
    </div>
  );
}