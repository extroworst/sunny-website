"use client";

import Link from "next/link";
import { useState } from "react";
import { MapPin, Phone, Mail, MessageCircle } from "lucide-react";
import { FacebookIcon } from "@/components/SocialIcon";
import { brand } from "@/lib/brand";

export function ContactClient() {
  const [form, setForm] = useState({ name: "", phone: "", message: "" });
  const [sent, setSent] = useState(false);

  function set(field: keyof typeof form) {
    return (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setForm((f) => ({ ...f, [field]: e.target.value }));
  }

  function buildWaMessage() {
    const chunks = [
      "Message from the Sunny Footwear website",
      "",
      form.name ? `Name: ${form.name}` : "",
      form.phone ? `Phone: ${form.phone}` : "",
      form.message || "Hello Sunny Footwear!",
    ].filter(Boolean);
    return encodeURIComponent(chunks.join("\n"));
  }

  const waHref = `https://wa.me/${brand.phoneHref.replace("tel:+", "")}?text=${buildWaMessage()}`;

  const inputCls =
    "w-full border border-line-strong bg-paper px-4 py-3 text-sm text-ink outline-none transition-colors placeholder:text-faint focus:border-ink";

  return (
    <div className="mx-auto w-full max-w-[1500px] px-6 sm:px-8 lg:px-14">
      <p className="flex items-center gap-3 text-[10px] font-extrabold uppercase tracking-[0.3em] text-ink-soft">
        <span className="h-px w-8 bg-sun" aria-hidden />
        Contact
      </p>
      <h1 className="mt-3 font-display text-[clamp(2.8rem,9vw,9rem)] uppercase leading-[0.85] tracking-[-0.02em] text-ink">
        Let&apos;s
        <br />
        talk<span className="text-sun">.</span>
      </h1>
      <p className="mt-6 max-w-xl text-[15px] leading-relaxed text-ink-soft">
        Questions about a pair, bulk or trade enquiries, after-sales support — reach the team directly. We reply fast.
      </p>

      <div className="mt-14 grid gap-10 lg:grid-cols-12">
        {/* Details */}
        <div className="lg:col-span-5">
          <ul className="divide-y divide-line border-y border-line">
            <li className="flex gap-5 py-6">
              <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-accent" strokeWidth={1.5} />
              <div>
                <p className="font-display text-sm font-semibold uppercase tracking-[0.14em]">Head office & factory</p>
                <p className="mt-2 text-sm leading-relaxed text-muted">{brand.address}</p>
              </div>
            </li>
            <li className="flex gap-5 py-6">
              <Phone className="mt-0.5 h-5 w-5 shrink-0 text-accent" strokeWidth={1.5} />
              <div>
                <p className="font-display text-sm font-semibold uppercase tracking-[0.14em]">Phone</p>
                <a href={brand.phoneHref} className="mt-2 block text-sm text-muted hover:text-ink">
                  {brand.phoneDisplay}
                </a>
              </div>
            </li>
            <li className="flex gap-5 py-6">
              <Mail className="mt-0.5 h-5 w-5 shrink-0 text-accent" strokeWidth={1.5} />
              <div>
                <p className="font-display text-sm font-semibold uppercase tracking-[0.14em]">Email</p>
                <a href={`mailto:${brand.email}`} className="mt-2 block text-sm break-all text-muted hover:text-ink">
                  {brand.email}
                </a>
              </div>
            </li>
            <li className="flex gap-5 py-6">
              <FacebookIcon className="mt-0.5 h-5 w-5 shrink-0 text-accent" />
              <div className="flex flex-col gap-1.5">
                <p className="font-display text-sm font-semibold uppercase tracking-[0.14em]">Social</p>
                <a href={brand.social.facebook} target="_blank" rel="noopener noreferrer" className="text-sm text-muted hover:text-ink">
                  Sunny Footwear on Facebook
                </a>
                <a href={brand.social.instagram} target="_blank" rel="noopener noreferrer" className="text-sm text-muted hover:text-ink">
                  @sunnyfootwear.official
                </a>
              </div>
            </li>
          </ul>
        </div>

        {/* Form */}
        <div className="lg:col-span-7">
          <div className="border border-line bg-white p-7 lg:p-10">
            <h2 className="font-display text-xl font-bold uppercase tracking-tight">Send a message</h2>
            {sent ? (
              <div className="mt-6">
                <p className="text-[15px] leading-relaxed text-muted">
                  Your message is ready. Open WhatsApp below to send it to the team — they&apos;ll get back to you.
                </p>
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-6 inline-flex items-center gap-2.5 bg-[#25D366] px-7 py-4 font-display text-[12px] font-semibold uppercase tracking-[0.16em] text-white transition-opacity hover:opacity-90"
                >
                  <MessageCircle className="h-4 w-4" strokeWidth={1.8} /> Open WhatsApp
                </a>
              </div>
            ) : (
              <form
                className="mt-6 grid gap-5"
                onSubmit={(e) => {
                  e.preventDefault();
                  setSent(true);
                }}
              >
                <div className="grid gap-5 sm:grid-cols-2">
                  <label className="block">
                    <span className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.16em] text-faint">Name</span>
                    <input value={form.name} onChange={set("name")} placeholder="Your name" className={inputCls} required />
                  </label>
                  <label className="block">
                    <span className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.16em] text-faint">Phone</span>
                    <input value={form.phone} onChange={set("phone")} placeholder="+91 …" className={inputCls} inputMode="tel" />
                  </label>
                </div>
                <label className="block">
                  <span className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.16em] text-faint">Message</span>
                  <textarea value={form.message} onChange={set("message")} placeholder="How can we help?" rows={5} className={`${inputCls} resize-none`} required />
                </label>
                <button
                  type="submit"
                  className="w-full bg-ink px-7 py-4 font-display text-[12px] font-semibold uppercase tracking-[0.16em] text-paper transition-colors hover:bg-black sm:w-auto"
                >
                  Prepare message
                </button>
              </form>
            )}
            <p className="mt-5 text-[11px] leading-relaxed text-faint">
              Your message is prepared as a WhatsApp draft — nothing is sent until you tap send in WhatsApp.
            </p>
          </div>
        </div>
      </div>

      <p className="mt-16 text-center text-[10px] uppercase tracking-[0.2em] text-faint">
        Made by RM Industries · <Link href="/about" className="hover:text-ink">about us</Link> ·{" "}
        <Link href="/shop" className="hover:text-ink">shop</Link>
      </p>
    </div>
  );
}