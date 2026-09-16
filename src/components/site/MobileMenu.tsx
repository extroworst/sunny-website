"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotionConfig } from "motion/react";
import { ArrowUpRight, ChevronDown, X } from "lucide-react";
import { useStore } from "@/lib/cart";
import { useAuth } from "@/lib/auth";
import { brand } from "@/lib/brand";
import { stopScroll, startScroll } from "@/lib/scroll";
import { SocialIcon } from "@/components/SocialIcon";
import { cn } from "@/lib/cn";

const GROUPS: { name: string; href: string; n: string }[] = [
  { name: "New Arrivals", href: "/shop?sort=latest", n: "01" },
  { name: "Bestsellers", href: "/shop?group=bestsellers", n: "02" },
  { name: "Shop All", href: "/shop", n: "03" },
];

const SHOP_GROUPS = [
  {
    name: "Men",
    href: "/shop?gender=men",
    types: ["Shoes", "Sliders", "Flip-flops"],
  },
  {
    name: "Women",
    href: "/shop?gender=women",
    types: ["Shoes", "Sliders", "Flip-flops"],
  },
  {
    name: "Kids",
    href: "/shop?gender=kids",
    types: ["School Shoes", "Crocs", "Shoes", "Sliders", "Flip-flops"],
  },
];

const list = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06, delayChildren: 0.12 } },
};
const item = {
  hidden: { y: "110%", opacity: 0 },
  show: { y: "0%", opacity: 1, transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] as const } },
};

export function MobileMenu() {
  const { menuOpen, setMenuOpen } = useStore();
  const { status, signOut } = useAuth();
  const reduce = useReducedMotionConfig();
const [shopOpen, setShopOpen] = useState(false);
  const [openGender, setOpenGender] = useState<string | null>("Men");

  const [wasOpen, setWasOpen] = useState(menuOpen);
  if (menuOpen && !wasOpen) {
    setWasOpen(true);
    setShopOpen(false);
    setOpenGender("Men");
  } else if (!menuOpen && wasOpen) {
    setWasOpen(false);
  }

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  useEffect(() => {
    if (!menuOpen) return;
    stopScroll();
    return () => startScroll();
  }, [menuOpen]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setMenuOpen(false);
    }
    if (menuOpen) window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen, setMenuOpen]);

  return (
    <AnimatePresence>
      {menuOpen ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="fixed inset-0 z-[90] flex flex-col bg-night lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
        >
          <div className="grain absolute inset-0" aria-hidden />
          <div className="relative flex h-20 items-center justify-between px-6">
            <span className="flex h-full items-center">
            <Image
              src="/brand/logo-light.webp"
              alt="Sunny Footwear"
              width={256}
              height={115}
              draggable={false}
              className="h-9 w-auto"
            />
          </span>
            <button
              type="button"
              onClick={() => setMenuOpen(false)}
              aria-label="Close menu"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-fog/25 text-fog"
            >
              <X className="h-5 w-5" strokeWidth={1.6} />
            </button>
          </div>

          <nav className="relative flex-1 overflow-y-auto px-6 pb-6" aria-label="Mobile">
            <motion.ul
              variants={list}
              initial={reduce ? "show" : "hidden"}
              animate="show"
              className="flex flex-col"
            >
              {/* Quick gender — thumb-friendly primary discovery */}
              <motion.li variants={item} className="border-b border-fog/10 py-5">
                <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.3em] text-fog/40">Shop by</p>
                <div className="grid grid-cols-3 gap-2">
                  {SHOP_GROUPS.map((g) => (
                    <Link
                      key={g.name}
                      href={g.href}
                      onClick={() => setMenuOpen(false)}
                      className="flex min-h-12 items-center justify-center border border-fog/20 font-display text-lg uppercase tracking-tight text-fog transition-colors active:border-sun active:text-sun"
                    >
                      {g.name}
                    </Link>
                  ))}
                </div>
              </motion.li>

              {/* Shop by gender — expandable */}
              <motion.li key="shop" variants={item} className="border-b border-fog/10">
<button
                  type="button"
                  onClick={() => setShopOpen((v) => !v)}
                  aria-expanded={shopOpen}
                  className="group flex w-full items-baseline justify-between py-5"
                >
                  <span className="flex items-baseline gap-4">
                    <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-fog/40">00</span>
                    <span className="font-display text-4xl uppercase leading-none tracking-tight text-fog">Shop</span>
                  </span>
                  <ChevronDown
                    className={cn("h-6 w-6 text-fog/50 transition-transform", shopOpen && "rotate-180")}
                    strokeWidth={1.6}
                  />
                </button>
                <AnimatePresence initial={false}>
                  {shopOpen ? (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3, ease: [0.32, 0.72, 0, 1] }}
                      className="overflow-hidden"
                    >
                      <div className="flex flex-col gap-5 pb-6 pl-4">
                        {SHOP_GROUPS.map((g) => (
                          <div key={g.name}>
                            <div className="flex items-center justify-between">
                              <Link
                                href={g.href}
                                onClick={() => setMenuOpen(false)}
                                className="font-display text-2xl uppercase tracking-tight text-fog transition-colors active:text-sun"
                              >
                                {g.name}
                              </Link>
<button
                                type="button"
                                onClick={() => setOpenGender(openGender === g.name ? null : g.name)}
                                aria-expanded={openGender === g.name}
                                aria-label={`Expand ${g.name} types`}
                                className="flex h-8 w-8 items-center justify-center rounded-full border border-fog/20 text-fog/60"
                              >
                                <ChevronDown
                                  className={cn("h-4 w-4 transition-transform", openGender === g.name && "rotate-180")}
                                  strokeWidth={1.6}
                                />
                              </button>
                            </div>
                            <AnimatePresence initial={false}>
                              {openGender === g.name ? (
                                <motion.ul
                                  initial={{ height: 0, opacity: 0 }}
                                  animate={{ height: "auto", opacity: 1 }}
                                  exit={{ height: 0, opacity: 0 }}
                                  className="overflow-hidden"
                                >
                                  {g.types.map((t) => (
                                    <li key={t}>
                                      <Link
                                        href={`/shop?gender=${g.name.toLowerCase()}&type=${t.toLowerCase().replace(/\s+/g, "-")}`}
                                        onClick={() => setMenuOpen(false)}
                                        className="block py-2 pl-4 text-[13px] text-fog/60 active:text-sun"
                                      >
                                        {t}
                                      </Link>
                                    </li>
                                  ))}
                                </motion.ul>
                              ) : null}
                            </AnimatePresence>
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  ) : null}
                </AnimatePresence>
              </motion.li>

              {GROUPS.map((g) => (
                <motion.li key={g.name} variants={item} className="border-b border-fog/10">
                  <Link
                    href={g.href}
                    onClick={() => setMenuOpen(false)}
                    className="group flex items-baseline justify-between py-5"
                  >
                    <span className="flex items-baseline gap-4">
                      <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-fog/40">
                        {g.n}
                      </span>
                      <span className="font-display text-4xl uppercase leading-none tracking-tight text-fog transition-colors group-active:text-sun">
                        {g.name}
                      </span>
                    </span>
                    <ArrowUpRight className="h-6 w-6 text-fog/50 transition-colors group-active:text-sun" />
                  </Link>
                </motion.li>
              ))}
            </motion.ul>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="mt-8 flex flex-col gap-5 text-[13px] text-fog/70"
            >
              <Link href="/about" onClick={() => setMenuOpen(false)} className="underline-offset-4 active:text-sun">
                About Sunny
              </Link>
              <Link href="/wishlist" onClick={() => setMenuOpen(false)} className="underline-offset-4 active:text-sun">
                Your wishlist
              </Link>
              <Link href="/track-order" onClick={() => setMenuOpen(false)} className="underline-offset-4 active:text-sun">
                Track your order
              </Link>
              <Link href="/contact" onClick={() => setMenuOpen(false)} className="underline-offset-4 active:text-sun">
                Wholesale & contact
              </Link>
              <div className="pt-2">
                <p className="text-[11px] font-extrabold uppercase tracking-[0.3em] text-fog/40">Account</p>
                <div className="mt-3 flex flex-col gap-2.5">
                  {status === "authenticated" ? (
                    <>
                      <Link
                        href="/account"
                        onClick={() => setMenuOpen(false)}
                        className="text-[13px] text-fog transition-colors active:text-sun"
                      >
                        Account
                      </Link>
                      <Link
                        href="/account/orders"
                        onClick={() => setMenuOpen(false)}
                        className="text-[13px] text-fog/70 transition-colors active:text-sun"
                      >
                        Orders
                      </Link>
                      <Link
                        href="/account/addresses"
                        onClick={() => setMenuOpen(false)}
                        className="text-[13px] text-fog/70 transition-colors active:text-sun"
                      >
                        Saved addresses
                      </Link>
                      <button
                        type="button"
                        onClick={() => {
                          setMenuOpen(false);
                          void signOut();
                        }}
                        className="text-left text-[13px] text-fog/70 transition-colors active:text-sun"
                      >
                        Log out
                      </button>
                    </>
                  ) : (
                    <>
                      <Link
                        href="/account/login"
                        onClick={() => setMenuOpen(false)}
                        className="text-[13px] text-fog transition-colors active:text-sun"
                      >
                        Log in
                      </Link>
                      <Link
                        href="/account/register"
                        onClick={() => setMenuOpen(false)}
                        className="text-[13px] text-fog/70 transition-colors active:text-sun"
                      >
                        Create account
                      </Link>
                    </>
                  )}
                </div>
              </div>
              <div className="flex flex-col gap-1 pt-3 text-fog/45">
                <a href={brand.phoneHref}>{brand.phoneDisplay}</a>
                <a href={`mailto:${brand.email}`}>{brand.email}</a>
              </div>
              <div className="mt-2 flex items-center gap-3">
                <a
                  href={brand.social.instagram}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Instagram"
                  className="flex h-11 w-11 items-center justify-center rounded-full border border-fog/25 text-fog"
                >
                  <SocialIcon name="instagram" className="h-4 w-4" />
                </a>
                <a
                  href={brand.social.facebook}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Facebook"
                  className="flex h-11 w-11 items-center justify-center rounded-full border border-fog/25 text-fog"
                >
                  <SocialIcon name="facebook" className="h-4 w-4" />
                </a>
              </div>
            </motion.div>
          </nav>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
