"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ChevronDown, Mail, MessageCircle, Phone } from "lucide-react";
import { brand } from "@/lib/brand";
import { countForGender } from "@/lib/products";
import { SocialIcon } from "@/components/SocialIcon";
import { cn } from "@/lib/cn";

const SHOP = [
  { name: "All styles", href: "/shop" },
  { name: "Men", href: "/shop?gender=men", count: () => countForGender("Men") },
  { name: "Women", href: "/shop?gender=women", count: () => countForGender("Women") },
  { name: "Kids", href: "/shop?gender=kids", count: () => countForGender("Kids") },
  { name: "New arrivals", href: "/shop?sort=latest" },
  { name: "Bestsellers", href: "/shop?group=bestsellers" },
];

const HELP = [
  { name: "Track order", href: "/track-order" },
  { name: "FAQ", href: "/faq" },
  { name: "Shipping", href: "/shipping" },
  { name: "Returns", href: "/returns" },
  { name: "Contact", href: "/contact" },
];

const COMPANY = [
  { name: "About", href: "/about" },
  { name: "All products", href: "/shop" },
  { name: "Help centre", href: "/faq" },
];

function Accordion({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border-b border-fog/10 md:border-0">
      <button
        type="button"
        className="flex w-full items-center justify-between py-4 text-left md:pointer-events-none md:py-0"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
      >
        <span className="text-[10px] font-bold uppercase tracking-[0.28em] text-fog/45">
          {title}
        </span>
        <ChevronDown
          className={cn(
            "h-4 w-4 text-fog/40 transition-transform md:hidden",
            open && "rotate-180"
          )}
        />
      </button>
      <div className={cn("pb-5 md:mt-5 md:block md:pb-0", open ? "block" : "hidden")}>
        {children}
      </div>
    </div>
  );
}

export function Footer() {
  const wa = `https://wa.me/${brand.phoneHref.replace("tel:+", "")}`;

  return (
    <footer className="bg-night text-fog/80">
      <div className="mx-auto w-full max-w-[1440px] px-5 pb-8 pt-12 sm:px-8 lg:px-12 lg:pt-16">
        <div className="grid gap-2 md:grid-cols-12 md:gap-10">
          <div className="md:col-span-4">
            <Image
              src="/brand/logo-light.webp"
              alt="Sunny Footwear"
              width={220}
              height={100}
              className="h-11 w-auto"
            />
            <p className="mt-5 max-w-xs text-[13px] leading-relaxed text-fog/50">
              {brand.tagline}
            </p>
            <div className="mt-6 flex items-center gap-2.5">
              <a
                href={brand.social.facebook}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-fog/15 text-fog/60 transition-colors hover:border-sun hover:text-sun"
              >
                <SocialIcon name="facebook" className="h-3.5 w-3.5" />
              </a>
              <a
                href={brand.social.instagram}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-fog/15 text-fog/60 transition-colors hover:border-sun hover:text-sun"
              >
                <SocialIcon name="instagram" className="h-3.5 w-3.5" />
              </a>
            </div>
            <a
              href={wa}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 inline-flex items-center gap-2 border border-fog/20 px-5 py-3 text-[10px] font-bold uppercase tracking-[0.2em] text-fog transition-colors hover:border-sun hover:text-sun"
            >
              <MessageCircle className="h-3.5 w-3.5 text-sun" strokeWidth={1.8} />
              Order on WhatsApp
            </a>
          </div>

          <div className="md:col-span-2">
            <Accordion title="Shop">
              <ul className="space-y-2.5">
                {SHOP.map((l) => (
                  <li key={l.name}>
                    <Link
                      href={l.href}
                      className="text-[13px] text-fog/65 transition-colors hover:text-fog"
                    >
                      {l.name}
                      {"count" in l && l.count ? (
                        <span className="ml-1.5 text-fog/35">{l.count()}</span>
                      ) : null}
                    </Link>
                  </li>
                ))}
              </ul>
            </Accordion>
          </div>

          <div className="md:col-span-2">
            <Accordion title="Help">
              <ul className="space-y-2.5">
                {HELP.map((l) => (
                  <li key={l.name}>
                    <Link
                      href={l.href}
                      className="text-[13px] text-fog/65 transition-colors hover:text-fog"
                    >
                      {l.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </Accordion>
          </div>

          <div className="md:col-span-4">
            <Accordion title="Company">
              <ul className="space-y-2.5">
                {COMPANY.map((l) => (
                  <li key={l.name}>
                    <Link
                      href={l.href}
                      className="text-[13px] text-fog/65 transition-colors hover:text-fog"
                    >
                      {l.name}
                    </Link>
                  </li>
                ))}
              </ul>
              <address className="mt-6 space-y-2.5 text-[13px] not-italic text-fog/50">
                <p className="max-w-xs leading-relaxed">{brand.address}</p>
                <a
                  href={brand.phoneHref}
                  className="flex items-center gap-2.5 text-fog/65 hover:text-fog"
                >
                  <Phone className="h-3.5 w-3.5 text-sun" strokeWidth={1.6} />
                  {brand.phoneDisplay}
                </a>
                <a
                  href={`mailto:${brand.email}`}
                  className="flex items-center gap-2.5 break-all text-fog/65 hover:text-fog"
                >
                  <Mail className="h-3.5 w-3.5 text-sun" strokeWidth={1.6} />
                  {brand.email}
                </a>
              </address>
            </Accordion>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-fog/10 pt-6 text-[10px] font-bold uppercase tracking-[0.18em] text-fog/35 sm:flex-row">
          <span>© {new Date().getFullYear()} {brand.name}</span>
          <span>Made in India</span>
        </div>
      </div>
    </footer>
  );
}
