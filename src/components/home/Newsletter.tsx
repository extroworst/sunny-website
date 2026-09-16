"use client";

import { useState, type FormEvent } from "react";
import { Container } from "@/components/ui";

export function Newsletter() {
  const [email, setEmail] = useState("");
  const [done, setDone] = useState(false);

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    setDone(true);
  }

  return (
    <section className="bg-fog py-10 sm:py-16">
      <Container>
        <div className="mx-auto max-w-xl text-center">
          <h2 className="font-sans text-[clamp(1.8rem,4vw,2.6rem)] font-extrabold uppercase tracking-[-0.03em] text-ink">
            Stay sunny.
          </h2>
          <p className="mt-3 text-[14px] text-ink-soft">
            New drops. New colours. Nothing unnecessary.
          </p>

          {done ? (
            <p className="mt-8 text-[13px] font-bold uppercase tracking-[0.2em] text-sun" role="status">
              You’re on the list.
            </p>
          ) : (
            <form
              onSubmit={onSubmit}
              className="mt-8 flex items-stretch border border-ink/15 bg-paper focus-within:border-ink"
            >
              <label htmlFor="newsletter-email" className="sr-only">
                Email address
              </label>
              <input
                id="newsletter-email"
                type="email"
                required
                autoComplete="email"
                placeholder="Email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="min-w-0 flex-1 bg-transparent px-4 py-3.5 text-[14px] text-ink outline-none placeholder:text-faint"
              />
              <button
                type="submit"
                aria-label="Subscribe"
                className="flex items-center justify-center bg-ink px-5 text-[13px] font-bold text-fog transition-colors hover:bg-sun"
              >
                →
              </button>
            </form>
          )}
        </div>
      </Container>
    </section>
  );
}
