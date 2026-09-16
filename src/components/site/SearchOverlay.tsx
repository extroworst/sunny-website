"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useDeferredValue, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, Search, X } from "lucide-react";
import { useStore } from "@/lib/cart";
import { formatINR, formatColor } from "@/lib/format";
import { stopScroll, startScroll } from "@/lib/scroll";
import { cn } from "@/lib/cn";
import type { Product } from "@/lib/data.gen";

const TRENDING = ["Shoes", "Sliders", "Flip-flops", "School Shoes", "Crocs", "Black"];
const RECENT_KEY = "sunny-recent-searches";
const CATEGORY_HINTS = [
  { match: /slider|slide/i, label: "Sliders", href: "/shop?type=sliders" },
  { match: /flip|flop/i, label: "Flip-flops", href: "/shop?type=flip-flops" },
  { match: /croc/i, label: "Crocs", href: "/shop?type=crocs" },
  { match: /school/i, label: "School Shoes", href: "/shop?type=school-shoes" },
  { match: /shoe|sneaker/i, label: "Shoes", href: "/shop?type=shoes" },
  { match: /\bmen|male\b/i, label: "Men", href: "/shop?gender=men" },
  { match: /\bwomen|female|ladies\b/i, label: "Women", href: "/shop?gender=women" },
  { match: /\bkids?|child|boy|girl\b/i, label: "Kids", href: "/shop?gender=kids" },
] as const;

function loadRecent(): string[] {
  try {
    const raw = window.localStorage.getItem(RECENT_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === "string").slice(0, 6) : [];
  } catch {
    return [];
  }
}

function pushRecent(value: string) {
  const next = [value, ...loadRecent().filter((t) => t.toLowerCase() !== value.toLowerCase())].slice(0, 6);
  try {
    window.localStorage.setItem(RECENT_KEY, JSON.stringify(next));
  } catch {
    /* ignore quota */
  }
}

export function SearchOverlay() {
  const { searchOpen, setSearchOpen } = useStore();
  const router = useRouter();
  const [query, setQuery] = useState("");
  const deferred = useDeferredValue(query);
  const inputRef = useRef<HTMLInputElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const term = deferred.trim();
  const [results, setResults] = useState<Product[]>([]);
  const [recent, setRecent] = useState<string[]>([]);

  // Search the merged catalog (static seed + ACTIVE admin-managed products)
  // through the public API so admin product edits show up live.
  useEffect(() => {
    let cancelled = false;
    if (!term) {
      setResults([]);
      return;
    }
    fetch(`/api/catalog/search?q=${encodeURIComponent(term)}&limit=8`)
      .then((r) => r.json())
      .then((d) => {
        if (!cancelled) setResults(Array.isArray(d.products) ? d.products : []);
      })
      .catch(() => {
        if (!cancelled) setResults([]);
      });
    return () => {
      cancelled = true;
    };
  }, [term]);

  const [lastTerm, setLastTerm] = useState(term);
  if (term !== lastTerm) {
    setLastTerm(term);
    setActiveIndex(0);
  }

  const [wasOpen, setWasOpen] = useState(false);
  if (searchOpen && !wasOpen) {
    setWasOpen(true);
    setQuery("");
    setActiveIndex(0);
  } else if (!searchOpen && wasOpen) {
    setWasOpen(false);
  }

  useEffect(() => {
    if (searchOpen) {
      setRecent(loadRecent());
      const raf = requestAnimationFrame(() => inputRef.current?.focus());
      return () => cancelAnimationFrame(raf);
    }
    return;
  }, [searchOpen]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setSearchOpen(false);
    }
    if (searchOpen) window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [searchOpen, setSearchOpen]);

  useEffect(() => {
    document.body.style.overflow = searchOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [searchOpen]);

  useEffect(() => {
    if (!searchOpen) return;
    stopScroll();
    return () => startScroll();
  }, [searchOpen]);

  function onInputKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (!term) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((i) => Math.min(results.length - 1, i + 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((i) => Math.max(0, i - 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      const target = results[activeIndex];
      if (target) {
        pushRecent(term);
        setSearchOpen(false);
        router.push(`/product/${target.slug}`);
      }
    }
  }

  return (
    <AnimatePresence>
      {searchOpen ? (
        <div className="fixed inset-0 z-[80]">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={() => setSearchOpen(false)}
            className="absolute inset-0 bg-ink/60 backdrop-blur-sm"
            aria-hidden
          />
          <motion.div
            initial={{ opacity: 0, y: -24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -24 }}
            transition={{ duration: 0.35, ease: [0.32, 0.72, 0, 1] }}
            className="absolute inset-x-0 top-0 max-h-[92vh] overflow-y-auto bg-fog"
            role="dialog"
            aria-modal="true"
            aria-label="Search site"
          >
            <div className="mx-auto w-full max-w-[1100px] px-6 pb-12 pt-8 sm:px-9">
              <div className="flex items-center gap-5">
                <div className="relative flex-1 border-b-2 border-ink pb-4">
                  <Search
                    className="pointer-events-none absolute left-0 top-2 h-6 w-6 text-faint"
                    strokeWidth={1.5}
                  />
                  <input
                    ref={inputRef}
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    onKeyDown={onInputKeyDown}
                    placeholder="Search Sunny…"
                    aria-label="Search products"
                    aria-describedby="search-hint"
                    className="w-full bg-transparent pl-10 font-display text-3xl uppercase leading-none tracking-tight text-ink outline-none placeholder:text-faint sm:text-5xl"
                  />
                  <span id="search-hint" className="sr-only">
                    Use up and down arrow keys to move between results and press enter to open.
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setSearchOpen(false)}
                  aria-label="Close search"
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-line-strong text-ink transition-colors hover:border-ink"
                >
                  <X className="h-5 w-5" strokeWidth={1.6} />
                </button>
              </div>

              {term ? (
                <>
                {CATEGORY_HINTS.some((h) => h.match.test(term)) ? (
                  <div className="mt-6 flex flex-wrap gap-2">
                    {CATEGORY_HINTS.filter((h) => h.match.test(term)).slice(0, 4).map((h) => (
                      <Link
                        key={h.href}
                        href={h.href}
                        onClick={() => {
                          pushRecent(term);
                          setSearchOpen(false);
                        }}
                        className="rounded-full border border-line-strong px-4 py-2 text-[10px] font-extrabold uppercase tracking-[0.16em] text-ink transition-colors hover:border-sun hover:text-sun"
                      >
                        {h.label}
                      </Link>
                    ))}
                  </div>
                ) : null}
                {results.length > 0 ? (
                  <>
                    <p className="mt-8 text-[10px] font-extrabold uppercase tracking-[0.26em] text-faint">
                      {results.length} {results.length === 1 ? "result" : "results"} for “{term}”
                    </p>
                    <ul className="mt-4 grid grid-cols-1 gap-x-8 gap-y-2 sm:grid-cols-2">
                      {results.map((p, i) => (
                        <motion.li
                          key={p.id}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: i * 0.04 }}
                        >
                          <Link
                            href={`/product/${p.slug}`}
                            onClick={() => setSearchOpen(false)}
                            onMouseEnter={() => setActiveIndex(i)}
                            className={cn(
                              "group flex items-center gap-5 border-b py-4",
                              activeIndex === i && "bg-paper"
                            )}
                          >
                            <div className="h-16 w-16 shrink-0 bg-stage">
                              <Image
                                src={p.image}
                                alt={p.name}
                                width={64}
                                height={64}
                                className="blend-stage h-full w-full object-contain"
                              />
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="truncate font-display text-base uppercase tracking-tight text-ink group-hover:text-sun">
                                {p.name}
                              </p>
                              <p className="mt-0.5 truncate text-[10px] font-bold uppercase tracking-[0.2em] text-faint">
                                {p.gender} · {p.type}
                                {p.colors.length ? ` · ${p.colors.map((c) => formatColor(c)).join(" ")}` : ""}
                              </p>
                            </div>
                            <span className="font-display text-base tracking-tight text-ink">
                              {formatINR(p.price)}
                            </span>
                            <ArrowUpRight className="h-4 w-4 text-faint transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-sun" />
                          </Link>
                        </motion.li>
                      ))}
                    </ul>
                  </>
                ) : (
                  <div className="mt-14 flex flex-col items-center text-center">
                    <p className="font-display text-4xl uppercase leading-none tracking-tight text-ink/80">
                      Nothing for “{term}”
                    </p>
                    <p className="mt-3 max-w-sm text-sm text-ink-soft">
                      Try a colour like “black”, a type like “sliders”, or browse a category below.
                    </p>
                    <div className="mt-6 flex flex-wrap justify-center gap-2.5">
                      {CATEGORY_HINTS.filter((h) => h.match.test(term)).slice(0, 3).map((h) => (
                        <Link
                          key={h.href}
                          href={h.href}
                          onClick={() => setSearchOpen(false)}
                          className="border border-sun px-5 py-2.5 text-[11px] font-extrabold uppercase tracking-[0.16em] text-sun transition-colors hover:bg-sun hover:text-white"
                        >
                          Browse {h.label}
                        </Link>
                      ))}
                      <Link
                        href="/shop"
                        onClick={() => setSearchOpen(false)}
                        className="border border-ink px-5 py-2.5 text-[11px] font-extrabold uppercase tracking-[0.16em] text-ink transition-colors hover:bg-ink hover:text-fog"
                      >
                        View all
                      </Link>
                      {TRENDING.map((t) => (
                        <button
                          key={t}
                          type="button"
                          onClick={() => setQuery(t)}
                          className="border border-line-strong px-5 py-2.5 text-[11px] font-extrabold uppercase tracking-[0.16em] text-ink transition-colors hover:border-ink hover:bg-ink hover:text-fog"
                        >
                          {t}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
                </>
              ) : (
                <div className="mt-9">
                  {recent.length > 0 ? (
                    <div className="mb-8">
                      <p className="text-[10px] font-bold uppercase tracking-[0.26em] text-faint">
                        Recent searches
                      </p>
                      <div className="mt-4 flex flex-wrap gap-2.5">
                        {recent.map((t) => (
                          <button
                            key={t}
                            type="button"
                            onClick={() => setQuery(t)}
                            className="border border-line px-5 py-2.5 text-[11px] font-extrabold uppercase tracking-[0.16em] text-ink-soft transition-colors hover:border-ink hover:text-ink"
                          >
                            {t}
                          </button>
                        ))}
                      </div>
                    </div>
                  ) : null}
                  <p className="text-[10px] font-bold uppercase tracking-[0.26em] text-faint">
                    Popular right now
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2.5">
                    {TRENDING.map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setQuery(t)}
                        className="border border-line-strong px-5 py-2.5 text-[11px] font-extrabold uppercase tracking-[0.16em] text-ink transition-colors hover:border-ink hover:bg-ink hover:text-fog"
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {term && results.length > 0 ? (
                <Link
                  href={`/shop?q=${encodeURIComponent(term)}`}
                  onClick={() => setSearchOpen(false)}
                  className="mt-10 inline-flex items-center gap-2 text-[12px] font-extrabold uppercase tracking-[0.22em] text-sun"
                >
                  View all results in shop →
                </Link>
              ) : null}
            </div>
          </motion.div>
        </div>
      ) : null}
    </AnimatePresence>
  );
}