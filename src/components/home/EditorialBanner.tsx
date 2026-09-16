import Image from "next/image";
import Link from "next/link";

export function EditorialBanner() {
  return (
    <section className="relative isolate min-h-[70svh] overflow-hidden bg-night sm:min-h-[75svh]">
      <Image
        src="/campaign/hero-campaign.jpg"
        alt=""
        fill
        sizes="100vw"
        className="object-cover opacity-90"
        priority={false}
      />
      <div
        className="absolute inset-0 bg-gradient-to-r from-night/75 via-night/35 to-transparent"
        aria-hidden
      />
      <div className="relative z-10 mx-auto flex min-h-[70svh] w-full max-w-[1440px] items-end px-5 pb-14 sm:min-h-[75svh] sm:px-8 sm:pb-16 lg:px-12">
        <div className="max-w-lg">
          <h2 className="font-sans text-[clamp(2.6rem,8vw,5rem)] font-extrabold uppercase leading-[0.9] tracking-[-0.04em] text-fog">
            Comfort
            <br />
            for a
            <br />
            brighter
            <br />
            tomorrow.
          </h2>
          <Link
            href="/shop"
            className="mt-8 inline-flex items-center gap-3 border border-fog/40 px-7 py-3.5 text-[11px] font-bold uppercase tracking-[0.22em] text-fog transition-colors hover:border-sun hover:bg-sun"
          >
            Shop collection <span aria-hidden>→</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
