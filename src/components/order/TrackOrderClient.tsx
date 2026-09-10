"use client";

import { useState } from "react";
import { Search } from "lucide-react";
import { getOrdersByMatch, type Order } from "@/lib/order";
import { validateEmail } from "@/lib/checkout";
import { OrderDetail } from "@/components/order/OrderDetailView";

export function TrackOrderClient({ initialOrderId = "" }: { initialOrderId?: string }) {
  const [orderId, setOrderId] = useState(initialOrderId);
  const [email, setEmail] = useState("");
  const [errors, setErrors] = useState<{ orderId?: string; email?: string }>({});
  const [result, setResult] = useState<Order | null | "none">(null);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const errs: typeof errors = {};
    const id = orderId.trim().replace(/^#/, "");
    if (!id) errs.orderId = "Enter your order number.";
    if (id && !/^SUN-[A-Z0-9]{6}$/i.test(id)) errs.orderId = "That doesn't look like an order number (format SUN-XXXXXX).";
    if (email.trim()) {
      const e = validateEmail(email);
      if (e) errs.email = e;
    }
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;
    const found = getOrdersByMatch({ orderId: id, email });
    setResult(found.length > 0 ? found[0] : "none");
  }

  const inputCls =
    "w-full border border-line-strong bg-paper px-4 py-3 text-sm text-ink outline-none transition-colors placeholder:text-faint focus:border-ink";

  return (
    <div className="mx-auto w-full max-w-3xl space-y-10">
      <section className="border border-line bg-paper p-6 sm:p-8">
        <h2 className="font-display text-2xl uppercase tracking-tight text-ink">Find your order</h2>
        <p className="mt-2 max-w-lg text-sm leading-relaxed text-ink-soft">
          Enter the order number from your confirmation — like SUN-AB12CD — and the email you used at checkout.
        </p>
        <form onSubmit={submit} noValidate className="mt-6 grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="track-orderId" className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.16em] text-faint">
              Order number
            </label>
            <input
              id="track-orderId"
              value={orderId}
              onChange={(e) => setOrderId(e.target.value.toUpperCase())}
              placeholder="SUN-XXXXXX"
              aria-invalid={Boolean(errors.orderId)}
              aria-describedby={errors.orderId ? "track-orderId-error" : undefined}
              className={errors.orderId ? `${inputCls} border-sun focus:border-sun` : inputCls}
              maxLength={11}
              autoCapitalize="characters"
            />
            {errors.orderId ? (
              <p id="track-orderId-error" role="alert" className="mt-1.5 text-[12px] font-medium text-sun">
                {errors.orderId}
              </p>
            ) : null}
          </div>
          <div>
            <label htmlFor="track-email" className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.16em] text-faint">
              Email used at checkout
            </label>
            <input
              id="track-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? "track-email-error" : undefined}
              className={errors.email ? `${inputCls} border-sun focus:border-sun` : inputCls}
              autoComplete="email"
              inputMode="email"
            />
            {errors.email ? (
              <p id="track-email-error" role="alert" className="mt-1.5 text-[12px] font-medium text-sun">
                {errors.email}
              </p>
            ) : null}
          </div>
          <div className="sm:col-span-2">
            <button
              type="submit"
              className="inline-flex items-center gap-2.5 bg-ink px-8 py-4 text-[11px] font-extrabold uppercase tracking-[0.22em] text-fog transition-colors hover:bg-sun"
            >
              <Search className="h-4 w-4" strokeWidth={2} /> Track order
            </button>
            <p className="mt-3 text-[11px] leading-relaxed text-faint">
              Email is optional — it adds an extra check before showing your order.
            </p>
          </div>
        </form>
      </section>

      {result === "none" ? (
        <section className="border border-line bg-paper p-6 sm:p-8">
          <h3 className="font-display text-xl uppercase tracking-tight text-ink">No matching order</h3>
          <p className="mt-2 max-w-lg text-sm leading-relaxed text-ink-soft">
            We couldn&apos;t find an order with that number{email ? " and email" : ""} on this device. Double-check the
            number — it starts with SUN- and is shown in your confirmation. If you placed the order from another
            browser or device, it won&apos;t appear here.
          </p>
        </section>
      ) : result ? (
        <OrderDetail order={result} />
      ) : (
        <section className="border border-line bg-paper p-6 sm:p-8">
          <h3 className="font-display text-xl uppercase tracking-tight text-ink">Guest lookups</h3>
          <p className="mt-2 max-w-lg text-sm leading-relaxed text-ink-soft">
            Orders are saved on the device you checked out from. No account is needed — keep your order number handy to
            track it here anytime.
          </p>
        </section>
      )}
    </div>
  );
}