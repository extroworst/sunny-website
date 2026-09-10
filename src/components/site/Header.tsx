"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Search, ShoppingBag, Heart, UserRound } from "lucide-react";
import { useStore } from "@/lib/cart";
import { useAuth } from "@/lib/auth";
import { cn } from "@/lib/cn";

const LINKS = [
  { name: "Shop", href: "/shop", dropdown: true },
  { name: "New", href: "/shop?sort=latest" },
  { name: "Bestsellers", href: "/shop?group=bestsellers" },
  { name: "About", href: "/about" },
];

// Cross-category types, always valid routes regardless of gender.
const SHOP_BY_TYPE = [
  { name: "Shoes", href: "/shop?type=shoes" },
  { name: "Sliders", href: "/shop?type=sliders" },
  { name: "Flip-flops", href: "/shop?type=flip-flops" },
  { name: "Crocs", href: "/shop?type=crocs" },
  { name: "School Shoes", href: "/shop?type=school-shoes" },
];

const MEGA_COLUMNS = [
  {
    title: "Men",
    href: "/shop?gender=men",
    links: [
      { name: "Shoes", href: "/shop?gender=men&type=shoes" },
      { name: "Sliders", href: "/shop?gender=men&type=sliders" },
      { name: "Flip-flops", href: "/shop?gender=men&type=flip-flops" },
    ],
  },
  {
    title: "Women",
    href: "/shop?gender=women",
    links: [
      { name: "Shoes", href: "/shop?gender=women&type=shoes" },
      { name: "Sliders", href: "/shop?gender=women&type=sliders" },
      { name: "Flip-flops", href: "/shop?gender=women&type=flip-flops" },
    ],
  },
  {
    title: "Kids",
    href: "/shop?gender=kids",
    links: [
      { name: "School Shoes", href: "/shop?gender=kids&type=school-shoes" },
      { name: "Crocs", href: "/shop?gender=kids&type=crocs" },
      { name: "Shoes", href: "/shop?gender=kids&type=shoes" },
      { name: "Sliders", href: "/shop?gender=kids&type=sliders" },
      { name: "Flip-flops", href: "/shop?gender=kids&type=flip-flops" },
    ],
  },
];

function ShopMegaMenu() {
  const [open, setOpen] = useState(false);

  return (
    <div
      className="group relative"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onFocus={() => setOpen(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) setOpen(false);
      }}
    >
      <button
        type="button"
        aria-haspopup="true"
        aria-expanded={open}
        aria-controls="shop-mega-menu"
        className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-[0.28em] text-ink/80 transition-colors hover:text-ink"
      >
        Shop
        <svg
          aria-hidden
          viewBox="0 0 12 12"
          className={cn("h-2.5 w-2.5 transition-transform duration-200", open && "rotate-180")}
          fill="none"
          stroke="currentColor"
          strokeWidth={1.6}
        >
          <path d="M2 4l4 4 4-4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      <AnimatePresence>
        {open ? (
          <motion.div
            id="shop-mega-menu"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="absolute left-1/2 top-full z-50 -translate-x-1/2 pt-4"
          >
            <div className="grid w-[min(92vw,760px)] grid-cols-3 gap-8 border border-line bg-fog p-8 shadow-xl">
              {MEGA_COLUMNS.map((col) => (
                <div key={col.title}>
                  <Link
                    href={col.href}
                    className="inline-flex items-center gap-2 border-b border-line pb-2 font-display text-lg uppercase leading-none tracking-tight text-ink transition-colors hover:text-sun"
                  >
                    {col.title}
                    <span aria-hidden className="text-sun">→</span>
                  </Link>
                  <ul className="mt-4 space-y-2.5">
                    {col.links.map((l) => (
                      <li key={l.name}>
                        <Link
                          href={l.href}
                          className="text-[12px] font-bold uppercase tracking-[0.12em] text-ink-soft transition-colors hover:text-sun"
                        >
                          {l.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}

              <div className="col-span-3 flex flex-wrap items-center gap-2 border-t border-line pt-4">
                <span className="text-[9px] font-extrabold uppercase tracking-[0.26em] text-faint">
                  Shop by type
                </span>
                {SHOP_BY_TYPE.map((t) => (
                  <Link
                    key={t.name}
                    href={t.href}
                    className="border border-line-strong px-3 py-1.5 text-[11px] font-extrabold uppercase tracking-[0.14em] text-ink transition-colors hover:border-ink hover:bg-ink hover:text-fog"
                  >
                    {t.name}
                  </Link>
                ))}
              </div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

function AccountButton({ status }: { status: "loading" | "authenticated" | "loggedOut" }) {
  const { signOut } = useAuth();
  const [open, setOpen] = useState(false);

  const loggedOut = status === "loggedOut" || status === "loading";

  if (loggedOut) {
    return (
      <Link
        href="/account/login"
        aria-label="Account"
        className="relative hidden h-11 items-center gap-2.5 rounded-full px-2 text-ink transition-colors hover:text-sun lg:flex sm:px-4"
      >
        <UserRound className="h-[19px] w-[19px]" strokeWidth={1.7} />
        <span className="hidden text-[10px] font-extrabold uppercase tracking-[0.28em] xl:inline">Account</span>
      </Link>
    );
  }

  return (
    <div
      className="group relative hidden lg:block"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <Link
        href="/account"
        aria-label="Account"
        aria-expanded={open}
        className="relative flex h-11 items-center gap-2.5 rounded-full px-2 text-ink transition-colors hover:text-sun sm:px-4"
      >
        <span className="relative inline-flex">
          <UserRound className="h-[19px] w-[19px]" strokeWidth={1.7} />
          <span aria-hidden className="absolute -right-1 -top-0.5 h-2 w-2 rounded-full bg-sun" />
        </span>
        <span className="hidden text-[10px] font-extrabold uppercase tracking-[0.28em] xl:inline">Account</span>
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
            <div className="w-52 border border-line bg-fog p-2 shadow-xl">
              <Link
                href="/account"
                onClick={() => setOpen(false)}
                className="block px-3 py-2 text-[11px] font-extrabold uppercase tracking-[0.16em] text-ink transition-colors hover:bg-paper"
              >
                Account
              </Link>
              <Link
                href="/account/orders"
                onClick={() => setOpen(false)}
                className="block px-3 py-2 text-[11px] font-extrabold uppercase tracking-[0.16em] text-ink-soft transition-colors hover:bg-paper hover:text-ink"
              >
                Orders
              </Link>
              <Link
                href="/wishlist"
                onClick={() => setOpen(false)}
                className="block px-3 py-2 text-[11px] font-extrabold uppercase tracking-[0.16em] text-ink-soft transition-colors hover:bg-paper hover:text-ink"
              >
                Wishlist
              </Link>
              <button
                type="button"
                onClick={() => void signOut()}
                className="block w-full px-3 py-2 text-left text-[11px] font-extrabold uppercase tracking-[0.16em] text-ink-soft transition-colors hover:bg-paper hover:text-sun"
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
  const { count, wishlist, setCartOpen, setSearchOpen, setMenuOpen } = useStore();
  const { status } = useAuth();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <motion.header
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
      className={cn(
        "fixed inset-x-0 top-0 z-[60] transition-all duration-500",
        scrolled
          ? "border-b border-line bg-fog/85 backdrop-blur-md"
          : "border-b border-transparent bg-transparent"
      )}
    >
      <a
        href="#skip-to-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:bg-sun focus:px-4 focus:py-2 focus:text-white"
      >
        Skip to content
      </a>

      <div
        className={cn(
          "mx-auto flex w-full max-w-[1500px] items-center justify-between gap-4 px-4 transition-all duration-500 sm:px-8 lg:px-14",
          scrolled ? "h-16" : "h-20"
        )}
      >
        <Link href="/" aria-label="Sunny Footwear — home" className="group shrink-0">
          <Image
            src="/brand/logo.webp"
            alt="Sunny Footwear"
            width={256}
            height={115}
            priority
            draggable={false}
            className="h-9 w-auto transition-opacity duration-300 sm:h-10"
          />
        </Link>

        <nav className="hidden items-center gap-10 lg:flex" aria-label="Primary">
          {LINKS.map((l) =>
            l.dropdown ? (
              <ShopMegaMenu key={l.name} />
            ) : (
              <Link
                key={l.name}
                href={l.href}
                className="group relative text-[11px] font-extrabold uppercase tracking-[0.28em] text-ink/80 transition-colors hover:text-ink"
              >
                {l.name}
                <span className="absolute -bottom-1.5 left-0 h-px w-full origin-left scale-x-0 bg-sun transition-transform duration-300 group-hover:scale-x-100" />
              </Link>
            )
          )}
        </nav>

        <div className="flex shrink-0 items-center gap-0 sm:gap-1.5">
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            aria-label="Search"
            className="flex h-11 items-center gap-2.5 rounded-full px-2 text-ink transition-colors hover:text-sun sm:px-4"
          >
            <Search className="h-[19px] w-[19px]" strokeWidth={1.7} />
            <span className="hidden text-[10px] font-extrabold uppercase tracking-[0.28em] xl:inline">
              Search
            </span>
          </button>

<AccountButton status={status} />

          <Link
            href="/wishlist"
            aria-label={`Wishlist, ${wishlist.length} item${wishlist.length === 1 ? "" : "s"}`}
            className="relative flex h-11 items-center gap-2.5 rounded-full px-2 text-ink transition-colors hover:text-sun sm:px-4"
          >
            <Heart className="h-[19px] w-[19px]" strokeWidth={1.7} />
            <AnimatePresence>
              {wishlist.length > 0 ? (
                <motion.span
                  key={wishlist.length}
                  initial={{ scale: 0.5, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.5, opacity: 0 }}
                  className="absolute right-0 top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-ink px-1.5 text-[10px] font-extrabold text-fog"
                >
                  {wishlist.length}
                </motion.span>
              ) : null}
            </AnimatePresence>
          </Link>

          <button
            type="button"
            id="cart-btn"
            onClick={() => setCartOpen(true)}
            aria-label={`Open bag, ${count} item${count === 1 ? "" : "s"}`}
            className="relative flex h-11 items-center gap-2.5 rounded-full px-2 text-ink transition-colors hover:text-sun sm:px-4"
          >
            <ShoppingBag className="h-[19px] w-[19px]" strokeWidth={1.7} />
            <AnimatePresence>
              {count > 0 ? (
                <motion.span
                  key={count}
                  initial={{ scale: 0.5, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.5, opacity: 0 }}
                  className="absolute -right-0.5 top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-sun px-1.5 text-[10px] font-extrabold text-white"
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
            className="ml-0 flex h-11 flex-col items-center justify-center gap-[5px] rounded-full px-2 text-ink lg:hidden sm:ml-1 sm:px-3"
          >
            <span className="h-px w-6 bg-current" />
            <span className="h-px w-6 bg-current" />
          </button>
        </div>
      </div>
    </motion.header>
  );
}
