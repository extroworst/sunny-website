import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export function SupportPage({
  title,
  body,
  eyebrow = "Help centre",
}: {
  title: string;
  body: ReactNode;
  eyebrow?: string;
}) {
  return (
    <div className="min-h-screen bg-fog pb-24 pt-28 lg:pt-36">
      <div className="mx-auto w-full max-w-[1500px] px-6 sm:px-8 lg:px-14">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-[10px] font-extrabold uppercase tracking-[0.22em] text-faint transition-colors hover:text-ink"
        >
          <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.8} /> Home
        </Link>
        <p className="mt-12 flex items-center gap-3 text-[10px] font-extrabold uppercase tracking-[0.3em] text-ink-soft">
          <span className="h-px w-8 bg-sun" aria-hidden />
          {eyebrow}
        </p>
        <h1 className="mt-4 font-display text-[clamp(2.8rem,7vw,7rem)] uppercase leading-[0.85] tracking-[-0.02em] text-ink">
          {title}
        </h1>
        <div className="mt-10 max-w-2xl border-t border-line pt-8 text-[15px] leading-relaxed text-ink-soft">
          {body}
        </div>

        <div className="mt-14 border border-line-strong bg-paper p-8 lg:p-12">
          <h2 className="font-display text-2xl uppercase leading-tight tracking-tight text-ink">
            Still have questions?
          </h2>
          <p className="mt-3 max-w-lg text-sm leading-relaxed text-ink-soft">
            For delivery timelines, return options or anything else, the fastest way is a direct message to the team.
          </p>
          <div className="mt-7 flex flex-wrap gap-4">
            <Link
              href="/contact"
              className="bg-sun px-8 py-4 text-[11px] font-extrabold uppercase tracking-[0.24em] text-white transition-colors hover:bg-sun-deep"
            >
              Contact us
            </Link>
            <Link
              href="/shop"
              className="border border-ink px-8 py-4 text-[11px] font-extrabold uppercase tracking-[0.24em] text-ink transition-colors hover:bg-ink hover:text-fog"
            >
              Browse products
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}