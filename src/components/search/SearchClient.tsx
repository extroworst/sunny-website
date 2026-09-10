"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowRight, Search, X } from "lucide-react";
import { searchProducts, BESTSELLERS } from "@/lib/products";
import { ProductCard } from "@/components/product/ProductCard";

const SUGGESTIONS = ["Shoes", "Sliders", "Flip-flops", "School shoes", "Crocs", "Kids"];

export function SearchClient({ initialQuery = "" }: { initialQuery?: string }) {
  const router = useRouter();
  const [value, setValue] = useState(initialQuery);
  const [submitted, setSubmitted] = useState(initialQuery);

  const results = searchProducts(submitted, 60);

  function run(q: string) {
    const term = q.trim();
    setSubmitted(term);
    if (term) router.replace(`/search?q=${encodeURIComponent(term)}`);
    else router.replace("/search");
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    run(value);
  }

  function pick(s: string) {
    setValue("");
    run(s.toLowerCase());
  }

  return (
    <div>
      <p className="flex items-center gap-3 text-[10px] font-extrabold uppercase tracking-[0.3em] text-ink-soft">
        <span className="h-px w-8 bg-sun" aria-hidden />
        Search
      </p>
      <h1 className="mt-4 font-display text-[clamp(2.6rem,8vw,6rem)] uppercase leading-[0.85] tracking-[-0.02em] text-ink">
        Find your fit<span className="text-sun">.</span>
      </h1>

      <form onSubmit={onSubmit} className="relative mt-8 max-w-2xl">
        <label htmlFor="search-page-input" className="sr-only">
          Search products
        </label>
        <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-faint" strokeWidth={1.8} />
        <input
          id="search-page-input"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="Sliders, school shoes, kids…"
          enterKeyHint="search"
          className="w-full border border-line-strong bg-paper py-4 pl-12 pr-12 text-base text-ink outline-none transition-colors placeholder:text-faint focus:border-ink"
          autoFocus
        />
        {value ? (
          <button
            type="button"
            onClick={() => {
              setValue("");
              run("");
            }}
            aria-label="Clear search"
            className="absolute right-3 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center text-faint transition-colors hover:text-ink"
          >
            <X className="h-4 w-4" strokeWidth={2} />
          </button>
        ) : null}
      </form>

      {!submitted ? (
        <section className="mt-10">
          <p className="text-[10px] font-extrabold uppercase tracking-[0.26em] text-faint">Try</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {SUGGESTIONS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => pick(s)}
                className="border border-line-strong px-4 py-2 text-[11px] font-extrabold uppercase tracking-[0.14em] text-ink transition-colors hover:border-ink hover:bg-ink hover:text-fog"
              >
                {s}
              </button>
            ))}
          </div>
          <div className="mt-12">
            <p className="text-[10px] font-extrabold uppercase tracking-[0.26em] text-faint">Popular right now</p>
            <ul className="mt-5 grid grid-cols-2 gap-x-5 gap-y-10 md:grid-cols-3 lg:grid-cols-4">
              {BESTSELLERS.slice(0, 4).map((p) => (
                <li key={p.id}>
                  <ProductCard product={p} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : results.length === 0 ? (
        <section className="mt-14 border border-line bg-paper p-8">
          <h2 className="font-display text-2xl uppercase tracking-tight text-ink">No results for “{submitted}”</h2>
          <p className="mt-3 max-w-lg text-sm leading-relaxed text-ink-soft">
            Check the spelling or try something more general — like “shoes” or “kids”.
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            {SUGGESTIONS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => pick(s)}
                className="border border-line-strong px-4 py-2 text-[11px] font-extrabold uppercase tracking-[0.14em] text-ink transition-colors hover:border-ink hover:bg-ink hover:text-fog"
              >
                {s}
              </button>
            ))}
          </div>
        </section>
      ) : (
        <section className="mt-10">
          <div className="flex items-baseline justify-between gap-4">
            <p className="text-[12px] font-bold uppercase tracking-[0.18em] text-ink-soft">
              {results.length} {results.length === 1 ? "result" : "results"} for “{submitted}”
            </p>
            <Link
              href="/shop"
              className="inline-flex items-center gap-1.5 border-b border-sun pb-0.5 text-[10px] font-extrabold uppercase tracking-[0.18em] text-sun"
            >
              Browse everything <ArrowRight className="h-3 w-3" strokeWidth={2.5} />
            </Link>
          </div>
          <ul className="mt-6 grid grid-cols-2 gap-x-5 gap-y-10 md:grid-cols-3 lg:grid-cols-4">
            {results.map((p) => (
              <li key={p.id}>
                <ProductCard product={p} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}