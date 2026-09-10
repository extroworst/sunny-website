"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Unhandled application error:", error);
  }, [error]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-fog px-6 pb-24 pt-28 text-center">
      <p className="flex items-center gap-3 text-[10px] font-extrabold uppercase tracking-[0.3em] text-ink-soft">
        <span className="h-px w-8 bg-sun" aria-hidden />
        Something tripped
      </p>
      <h1 className="mt-5 font-display text-[clamp(3rem,12vw,10rem)] uppercase leading-[0.85] tracking-[-0.03em] text-ink">
        Off
        <br />
        balance<span className="text-sun">.</span>
      </h1>
      <p className="mt-6 max-w-md text-[15px] leading-relaxed text-ink-soft">
        An unexpected error just happened. Try again — or head back to the shop.
      </p>
      <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
        <button
          type="button"
          onClick={reset}
          className="inline-flex items-center gap-2.5 bg-ink px-9 py-4 text-[11px] font-extrabold uppercase tracking-[0.24em] text-fog transition-colors hover:bg-sun"
        >
          Try again
        </button>
        <Link
          href="/"
          className="inline-flex items-center gap-2.5 border border-ink px-9 py-4 text-[11px] font-extrabold uppercase tracking-[0.24em] text-ink transition-colors hover:bg-ink hover:text-fog"
        >
          Back to sunny
        </Link>
      </div>
      {error?.digest ? (
        <p className="mt-8 text-[10px] font-bold uppercase tracking-[0.2em] text-faint">
          Reference: {error.digest}
        </p>
      ) : null}
    </div>
  );
}