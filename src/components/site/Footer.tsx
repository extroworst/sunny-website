import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, Mail, MessageCircle, Phone } from "lucide-react";
import { brand } from "@/lib/brand";
import { countForGender, countForType } from "@/lib/products";
import { SocialIcon } from "@/components/SocialIcon";

const SHOP_TYPES: { name: string; slug: string; countKey?: string }[] = [
  { name: "Shoes", slug: "shoes" },
  { name: "Sliders", slug: "sliders" },
  { name: "Flip-flops", slug: "flip-flops" },
  { name: "Crocs", slug: "crocs" },
  { name: "School Shoes", slug: "school-shoes", countKey: "Boys School Shoes|Girls School Shoes" },
];

const HELP_LINKS = [
  { name: "Track your order", href: "/track-order" },
  { name: "FAQ", href: "/faq" },
  { name: "Shipping", href: "/shipping" },
  { name: "Returns", href: "/returns" },
  { name: "Contact", href: "/contact" },
];

export function Footer() {
  const waHref = `https://wa.me/${brand.phoneHref.replace("tel:+", "")}`;

  return (
    <footer className="grain bg-night text-fog/80">
      <div className="mx-auto w-full max-w-[1500px] px-6 pb-6 pt-14 sm:px-8 lg:px-14 lg:pt-20">
        <div className="grid grid-cols-2 gap-x-6 gap-y-12 md:grid-cols-12">
          <div className="col-span-2 md:col-span-4">
            <Image
              src="/brand/logo-light.webp"
              alt="Sunny Footwear"
              width={256}
              height={115}
              draggable={false}
              className="h-14 w-auto"
            />
            <p className="mt-6 max-w-xs text-sm leading-relaxed text-fog/55">{brand.tagline}</p>
            <div className="mt-7 flex items-center gap-3">
              <a
                href={brand.social.facebook}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Sunny Footwear on Facebook"
                className="flex h-11 w-11 items-center justify-center rounded-full border border-fog/15 text-fog/70 transition-colors hover:border-sun hover:text-sun"
              >
                <SocialIcon name="facebook" className="h-4 w-4" />
              </a>
              <a
                href={brand.social.instagram}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Sunny Footwear on Instagram"
                className="flex h-11 w-11 items-center justify-center rounded-full border border-fog/15 text-fog/70 transition-colors hover:border-sun hover:text-sun"
              >
                <SocialIcon name="instagram" className="h-4 w-4" />
              </a>
              <a
                href={brand.website ? `https://${brand.website}` : "/"}
                target="_blank"
                rel="noopener noreferrer"
                className="ml-auto text-[10px] font-extrabold uppercase tracking-[0.26em] text-fog/40 underline-offset-4 hover:text-sun hover:underline"
              >
                {brand.website}
              </a>
            </div>

            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-8 inline-flex items-center gap-2.5 border border-fog/20 px-6 py-3.5 text-[11px] font-extrabold uppercase tracking-[0.2em] text-fog transition-colors hover:border-sun hover:text-sun"
            >
              <MessageCircle className="h-4 w-4 text-sun" strokeWidth={1.8} />
              Order on WhatsApp
            </a>
          </div>

          <div className="md:col-span-3">
            <p className="text-[10px] font-extrabold uppercase tracking-[0.3em] text-fog/40">Shop</p>
            <ul className="mt-6 space-y-3">
              <li>
                <Link href="/shop" className="font-display text-xl uppercase leading-none tracking-tight text-fog transition-colors hover:text-sun">
                  All styles
                  <span className="ml-1.5 font-sans text-[12px] font-bold tracking-normal text-fog/40">
                    {countForGender("Men") + countForGender("Women") + countForGender("Kids")}
                  </span>
                </Link>
              </li>
              {[
                { name: "Men", gender: "men" },
                { name: "Women", gender: "women" },
                { name: "Kids", gender: "kids" },
              ].map((g) => (
                <li key={g.gender}>
                  <Link
                    href={`/shop?gender=${g.gender}`}
                    className="font-display text-xl uppercase leading-none tracking-tight text-fog transition-colors hover:text-sun"
                  >
                    {g.name}
                    <span className="ml-1.5 font-sans text-[12px] font-bold tracking-normal text-fog/40">
                      {countForGender(g.gender as "Men" | "Women" | "Kids")}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
            <ul className="mt-5 space-y-1.5 border-l border-fog/15 pl-4">
              {SHOP_TYPES.map((t) => (
                <li key={t.slug}>
                  <Link
                    href={`/shop?type=${t.slug}`}
                    className="text-[13px] text-fog/50 transition-colors hover:text-fog"
                  >
                    {t.name}
                    <span className="ml-1.5 text-fog/30">
                    {t.countKey
                      ? t.countKey.split("|").reduce((n, k) => n + countForType(k.trim()), 0)
                      : countForType(t.name)}
                  </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-2">
            <p className="text-[10px] font-extrabold uppercase tracking-[0.3em] text-fog/40">Help</p>
            <ul className="mt-6 space-y-3 text-sm">
              {HELP_LINKS.map((l) => (
                <li key={l.name}>
                  <Link href={l.href} className="text-fog/60 transition-colors hover:text-fog">
                    {l.name}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/account" className="inline-flex items-center gap-1 text-fog/60 transition-colors hover:text-sun">
                  Account <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </li>
            </ul>
          </div>

          <div className="col-span-2 md:col-span-3">
            <p className="text-[10px] font-extrabold uppercase tracking-[0.3em] text-fog/40">Company</p>
            <ul className="mt-6 space-y-3 text-sm">
              <li>
                <Link href="/about" className="text-fog/60 transition-colors hover:text-fog">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/shop" className="text-fog/60 transition-colors hover:text-fog">
                  All Products
                </Link>
              </li>
              <li>
                <Link href="/faq" className="text-fog/60 transition-colors hover:text-fog">
                  Help Centre
                </Link>
              </li>
            </ul>

            <address className="mt-8 space-y-3 text-sm not-italic">
              <p className="max-w-xs text-[13px] leading-relaxed text-fog/50">{brand.address}</p>
              <a href={brand.phoneHref} className="flex items-center gap-3 text-fog/60 hover:text-fog">
                <Phone className="h-4 w-4 shrink-0 text-sun" strokeWidth={1.6} />
                {brand.phoneDisplay}
              </a>
              <a href={`mailto:${brand.email}`} className="flex items-center gap-3 break-all text-fog/60 hover:text-fog">
                <Mail className="h-4 w-4 shrink-0 text-sun" strokeWidth={1.6} />
                {brand.email}
              </a>
            </address>
          </div>
        </div>

        <div className="mt-16 overflow-hidden border-t border-fog/10 pt-10">
          <p
            aria-hidden
            className="select-none whitespace-nowrap text-center font-display text-[16vw] uppercase leading-[0.85] tracking-[-0.03em] text-fog/[0.06] lg:text-[12.5vw]"
          >
            Sunny Footwear
          </p>
        </div>

        <div className="mt-6 flex flex-col items-center justify-between gap-3 border-t border-fog/10 pt-6 text-[10px] font-bold uppercase tracking-[0.2em] text-fog/35 sm:flex-row">
          <span>© 2026 {brand.name}</span>
          <span>Made in India</span>
          <span>Quality footwear for every step</span>
        </div>
      </div>
    </footer>
  );
}
