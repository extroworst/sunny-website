"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { Check, ChevronDown, ChevronsUpDown } from "lucide-react";
import { cn } from "@/lib/cn";
import { INDIAN_STATES, citiesForState } from "@/lib/india";

const inputBase =
  "w-full border border-line-strong bg-paper px-4 py-3 text-sm text-ink outline-none transition-colors placeholder:text-faint focus:border-ink";
const inputErr = `${inputBase} border-sun focus:border-sun`;

type StateSelectProps = {
  id?: string;
  value: string;
  onChange: (state: string) => void;
  error?: boolean;
  className?: string;
};

/** Searchable dropdown of official Indian states & UTs. */
export function StateSelect({ id, value, onChange, error, className }: StateSelectProps) {
  const autoId = useId();
  const fieldId = id ?? autoId;
  const rootRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return INDIAN_STATES as readonly string[];
    return INDIAN_STATES.filter((s) => s.toLowerCase().includes(q));
  }, [query]);

  useEffect(() => {
    if (!open) return;
    function onDoc(e: MouseEvent) {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onDoc);
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={rootRef} className={cn("relative", className)}>
      <button
        type="button"
        id={fieldId}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => {
          setOpen((o) => !o);
          setQuery("");
        }}
        className={cn(
          "flex min-h-[48px] w-full items-center justify-between gap-2 border bg-paper px-4 py-3 text-left text-sm outline-none transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sun",
          error ? "border-sun" : "border-line-strong focus:border-ink",
          value ? "text-ink" : "text-faint"
        )}
      >
        <span className="truncate">{value || "Select state"}</span>
        <ChevronDown className={cn("h-4 w-4 shrink-0 text-ink-soft transition-transform", open && "rotate-180")} />
      </button>

      {open ? (
        <div className="absolute left-0 right-0 z-40 mt-1.5 overflow-hidden border border-line bg-paper shadow-xl">
          <div className="border-b border-line p-2">
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search state…"
              autoFocus
              className="w-full border border-line-strong bg-fog px-3 py-2.5 text-sm text-ink outline-none placeholder:text-faint focus:border-ink"
              aria-label="Search states"
            />
          </div>
          <ul role="listbox" aria-label="Indian states" className="max-h-56 overflow-y-auto py-1">
            {filtered.length === 0 ? (
              <li className="px-4 py-3 text-sm text-ink-soft">No states match</li>
            ) : (
              filtered.map((s) => (
                <li key={s} role="option" aria-selected={value === s}>
                  <button
                    type="button"
                    onClick={() => {
                      onChange(s);
                      setOpen(false);
                      setQuery("");
                    }}
                    className={cn(
                      "flex w-full items-center justify-between px-4 py-3 text-left text-sm transition-colors hover:bg-ink/5",
                      value === s ? "text-ink" : "text-ink-soft"
                    )}
                  >
                    {s}
                    {value === s ? <Check className="h-3.5 w-3.5 text-sun" strokeWidth={2.2} /> : null}
                  </button>
                </li>
              ))
            )}
          </ul>
        </div>
      ) : null}
    </div>
  );
}

type CityComboboxProps = {
  id?: string;
  value: string;
  onChange: (city: string) => void;
  state: string;
  error?: boolean;
  maxLength?: number;
  className?: string;
};

/**
 * Searchable city combobox. Suggestions depend on selected state when available,
 * but any legitimate city string can still be typed freely.
 */
export function CityCombobox({
  id,
  value,
  onChange,
  state,
  error,
  maxLength = 60,
  className,
}: CityComboboxProps) {
  const autoId = useId();
  const fieldId = id ?? autoId;
  const listId = `${fieldId}-list`;
  const rootRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);

  const suggestions = useMemo(() => {
    const pool = citiesForState(state);
    const q = value.trim().toLowerCase();
    if (!q) return pool.slice(0, 12);
    return pool.filter((c) => c.toLowerCase().includes(q)).slice(0, 12);
  }, [state, value]);

  useEffect(() => {
    if (!open) return;
    function onDoc(e: MouseEvent) {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [open]);

  return (
    <div ref={rootRef} className={cn("relative", className)}>
      <div className="relative">
        <input
          id={fieldId}
          type="text"
          role="combobox"
          aria-expanded={open}
          aria-controls={listId}
          aria-autocomplete="list"
          value={value}
          maxLength={maxLength}
          autoComplete="address-level2"
          placeholder={state ? "City or town" : "Select state first (or type city)"}
          onChange={(e) => {
            onChange(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          className={cn(error ? inputErr : inputBase, "pr-10")}
        />
        <button
          type="button"
          tabIndex={-1}
          aria-label="Show city suggestions"
          onClick={() => setOpen((o) => !o)}
          className="absolute inset-y-0 right-0 flex w-10 items-center justify-center text-ink-soft"
        >
          <ChevronsUpDown className="h-4 w-4" strokeWidth={1.7} />
        </button>
      </div>

      {open && suggestions.length > 0 ? (
        <ul
          id={listId}
          role="listbox"
          aria-label="City suggestions"
          className="absolute left-0 right-0 z-40 mt-1.5 max-h-52 overflow-y-auto border border-line bg-paper py-1 shadow-xl"
        >
          {suggestions.map((c) => (
            <li key={c} role="option" aria-selected={value === c}>
              <button
                type="button"
                onClick={() => {
                  onChange(c);
                  setOpen(false);
                }}
                className={cn(
                  "flex w-full items-center justify-between px-4 py-3 text-left text-sm transition-colors hover:bg-ink/5",
                  value === c ? "text-ink" : "text-ink-soft"
                )}
              >
                {c}
                {value === c ? <Check className="h-3.5 w-3.5 text-sun" strokeWidth={2.2} /> : null}
              </button>
            </li>
          ))}
          <li className="border-t border-line px-4 py-2 text-[11px] text-faint">
            Don’t see your city? Keep typing — any city is accepted.
          </li>
        </ul>
      ) : null}
    </div>
  );
}
