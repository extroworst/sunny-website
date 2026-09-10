"use client";

import { X } from "lucide-react";
import { formatSize } from "@/lib/format";
import type { Product } from "@/lib/data.gen";

// Reference adult + kids UK sizing rows (industry-standard approximation).
const ADULT_ROWS = [
  { uk: 6, cm: 24.5 },
  { uk: 7, cm: 25.4 },
  { uk: 8, cm: 26.2 },
  { uk: 9, cm: 27.1 },
  { uk: 10, cm: 28.0 },
  { uk: 11, cm: 28.8 },
  { uk: 12, cm: 29.6 },
];

const KIDS_ROWS = [
  { uk: 1, cm: 21.0 },
  { uk: 2, cm: 21.7 },
  { uk: 3, cm: 22.4 },
  { uk: 4, cm: 22.9 },
  { uk: 5, cm: 23.7 },
  { uk: 6, cm: 24.4 },
  { uk: 7, cm: 25.0 },
  { uk: 8, cm: 25.7 },
  { uk: 9, cm: 26.3 },
  { uk: 10, cm: 27.0 },
];

export function SizeGuide({ product, onClose }: { product: Product; onClose: () => void }) {
  const isKids = product.gender === "Kids";
  const rows = isKids ? KIDS_ROWS : ADULT_ROWS;

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-line p-5">
        <div>
          <h2 className="font-display text-2xl uppercase leading-none tracking-tight text-ink">
            Size guide
          </h2>
          <p className="mt-1 text-[10px] font-bold uppercase tracking-[0.24em] text-ink-soft">
            {isKids ? "Kids" : "Adult"} UK sizes
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close size guide"
          className="flex h-10 w-10 items-center justify-center rounded-full border border-line-strong text-ink transition-colors hover:border-ink"
        >
          <X className="h-5 w-5" strokeWidth={1.6} />
        </button>
      </div>

      <div className="overflow-y-auto px-5 py-5" data-lenis-prevent>
        <p className="text-sm leading-relaxed text-ink-soft">
          Sizes are UK. For the most accurate fit, measure your foot in centimetres and match it to the
          closest UK size below.
        </p>

        <table className="mt-5 w-full border-collapse border border-line-strong">
          <thead>
            <tr className="bg-paper text-left text-[10px] font-extrabold uppercase tracking-[0.2em] text-ink-soft">
              <th className="border-b border-line-strong px-4 py-2.5">UK size</th>
              <th className="border-b border-line-strong px-4 py-2.5">Foot length (cm)</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.uk} className="border-b border-line last:border-0">
                <td className="px-4 py-2.5 text-sm font-bold text-ink">
                  {formatSize(`${r.uk} UK${isKids ? " K" : ""}`)}
                </td>
                <td className="px-4 py-2.5 text-sm text-ink-soft">{r.cm.toFixed(1)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <p className="mt-5 text-[12px] leading-relaxed text-faint">
          This is a general guide. If you are between sizes, we recommend sizing up. Need help picking a
          size? Our team can help — just get in touch.
        </p>
      </div>
    </div>
  );
}
