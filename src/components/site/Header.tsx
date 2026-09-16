"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Heart, Search, ShoppingBag, UserRound } from "lucide-react";
import { useStore } from "@/lib/cart";
import { useAuth } from "@/lib/auth";
import { cn } from "@/lib/cn";

const NAV = [
  { name: "Men", href: "/shop?gender=men" },
  { name: "Women", href: "/shop?gender=women" },
  { name: "Kids", href: "/shop?gender=kids" },
  { name: "New Arrivals", href: "/shop?sort=latest" },
  { name: "Bestsellers", href: "/shop?group=bestsellers" },
];

function AccountButton({ status }: { status: "loading" | "authenticated" | "loggedOut" }) {
  const { signOut } = useAuth();
  const [open, setOpen] = useState(false);
  const loggedOut = status === "loggedOut" || status === "loading";

  if (loggedOut) {
    return (
      <Link
        href="/account/login"
        aria-label="Account"
        className="flex h-10 w-10 items-center justify-center rounded-full text-ink transition-colors hover:bg-ink/5 hover:text-sun"
      >
        <UserRound className="h-[18px] w-[18px]" strokeWidth={1.7} />
      </Link>
    );
  }

  return (
    <div
      className="relative"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <Link
        href="/account"
        aria-label="Account"
        aria-expanded={open}
        className="relative flex h-10 w-10 items-center justify-center rounded-full text-ink transition-colors hover:bg-ink/5 hover:text-sun"
      >
        <UserRound className="h-[18px] w-[18px]" strokeWidth={1.7} />
        <span aria-hidden className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-sun" />
      </Link>
      <AnimatePresence>
        {open ? (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6 }}
            transition={{ duration: 0.15 }}
            className="absolute right-0 top-full z-50 pt-3"
          >
            <div className="w-44 overflow-hidden rounded-2xl border border-white/50 bg-fog/95 p-1.5 shadow-xl backdrop-blur-xl">
              {[
                { href: "/account", label: "Account" },
                { href: "/account/orders", label: "Orders" },
                { href: "/wishlist", label: "Wishlist" },
              ].map((l) => (
                <Link
                  key={l.href}
                  href={l.href}
                  onClick={() => setOpen(false)}
                  className="block rounded-xl px-3 py-2.5 text-[11px] font-bold uppercase tracking-[0.16em] text-ink transition-colors hover:bg-paper"
                >
                  {l.label}
                </Link>
              ))}
              <button
                type="button"
                onClick={() => void signOut()}
                className="block w-full rounded-xl px-3 py-2.5 text-left text-[11px] font-bold uppercase tracking-[0.16em] text-ink-soft transition-colors hover:bg-paper hover:text-sun"
              >
                Logout
              </button>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

export function Header() {
  const count = useStore((s) => s.count);
  const wishlistCount = useStore((s) => s.wishlist.length);
  const setCartOpen = useStore((s) => s.setCartOpen);
  const setSearchOpen = useStore((s) => s.setSearchOpen);
  const setMenuOpen = useStore((s) => s.setMenuOpen);
  const { status } = useAuth();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-[60] px-3 pt-[max(0.65rem,env(safe-area-inset-top))] sm:px-5">
      <a
        href="#skip-to-content"
        className="pointer-events-auto sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:bg-sun focus:px-4 focus:py-2 focus:text-white"
      >
        Skip to content
      </a>

      <div
        className={cn(
          "pointer-events-auto mx-auto flex w-full max-w-[1120px] items-center gap-2 rounded-full border px-2.5 py-1.5 shadow-[0_8px_32px_-16px_rgba(17,17,17,0.28)] backdrop-blur-xl transition-all duration-500 sm:gap-3 sm:px-3 sm:py-2",
          scrolled ? "border-white/55 bg-fog/92" : "border-white/40 bg-fog/60"
        )}
      >
        <Link href="/" aria-label="Sunny Footwear — home" className="shrink-0 pl-1.5 sm:pl-2">
          <Image
            src="/brand/logo.webp"
            alt="Sunny Footwear"
            width={256}
            height={115}
            priority
            draggable={false}
            className="h-7 w-auto sm:h-8"
          />
        </Link>

        <nav
          className="hidden flex-1 items-center justify-center gap-0.5 lg:flex"
          aria-label="Primary"
        >
          {NAV.map((l) => (
            <Link
              key={l.name}
              href={l.href}
              className="rounded-full px-3 py-2 text-[11px] font-bold uppercase tracking-[0.18em] text-ink/75 transition-colors hover:bg-ink/5 hover:text-ink"
            >
              {l.name}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex shrink-0 items-center gap-0.5">
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            aria-label="Search"
            className="flex h-10 w-10 items-center justify-center rounded-full text-ink transition-colors hover:bg-ink/5 hover:text-sun"
          >
            <Search className="h-[18px] w-[18px]" strokeWidth={1.7} />
          </button>

          <Link
            href="/wishlist"
            aria-label="Wishlist"
            className="relative flex h-10 w-10 items-center justify-center rounded-full text-ink transition-colors hover:bg-ink/5 hover:text-sun"
          >
            <Heart className="h-[18px] w-[18px]" strokeWidth={1.7} />
            {wishlistCount > 0 ? (
              <span className="absolute -right-0.5 -top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-sun px-1 text-[9px] font-extrabold text-white">
                {wishlistCount > 99 ? "99+" : wishlistCount}
              </span>
            ) : null}
          </Link>

          <div className="hidden sm:block">
            <AccountButton status={status} />
          </div>

          <button
            type="button"
            onClick={() => setCartOpen(true)}
            aria-label={`Open bag, ${count} item${count === 1 ? "" : "s"}`}
            className="relative flex h-10 w-10 items-center justify-center rounded-full text-ink transition-colors hover:bg-ink/5 hover:text-sun"
          >
            <ShoppingBag className="h-[18px] w-[18px]" strokeWidth={1.7} />
            <AnimatePresence>
              {count > 0 ? (
                <motion.span
                  key={count}
                  initial={{ scale: 0.5, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.5, opacity: 0 }}
                  className="absolute -right-0.5 -top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-sun px-1 text-[9px] font-extrabold text-white"
                >
                  {count}
                </motion.span>
              ) : null}
            </AnimatePresence>
          </button>

          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-label="Open menu"
            className="flex h-10 w-10 flex-col items-center justify-center gap-[5px] rounded-full text-ink transition-colors hover:bg-ink/5 lg:hidden"
          >
            <span className="h-px w-5 bg-current" />
            <span className="h-px w-5 bg-current" />
          </button>
        </div>
      </div>
    </header>
  );
}
