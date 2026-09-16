"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AlertTriangle, Check, Lock, MessageCircle, PencilLine, ShieldCheck } from "lucide-react";
import { useStore, validateCartLine } from "@/lib/cart";
import { createOrder, saveOrder, submitOrderToServer } from "@/lib/order";
import { validateCheckout, hasErrors, DEFAULT_COUNTRY, COUNTRY_OPTIONS, FIELD_MAX } from "@/lib/checkout";
import { calcTotals } from "@/lib/pricing";
import { notificationsAvailable } from "@/lib/notifications";
import { brand } from "@/lib/brand";
import { formatINR, formatSize, formatColor } from "@/lib/format";
import { cn } from "@/lib/cn";
import { CityCombobox, StateSelect } from "@/components/ui/IndiaAddressFields";

const STEPS = [
  { key: "customer", label: "Your details" },
  { key: "address", label: "Shipping address" },
  { key: "review", label: "Review order" },
  { key: "payment", label: "Payment" },
] as const;

type Step = (typeof STEPS)[number]["key"];

const inputCls =
  "w-full border border-line-strong bg-paper px-4 py-3 text-sm text-ink outline-none transition-colors placeholder:text-faint focus:border-ink";
const inputErrCls = `${inputCls} border-sun focus:border-sun`;

function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: (id: string) => React.ReactNode;
}) {
  const id = `field-${label.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.16em] text-faint">
        {label}
      </label>
      {children(id)}
      {error ? (
        <p id={`${id}-error`} role="alert" className="mt-1.5 text-[12px] font-medium text-sun">
          {error}
        </p>
      ) : null}
    </div>
  );
}

function Stepper({ current }: { current: Step }) {
  const index = STEPS.findIndex((s) => s.key === current);
  return (
    <ol className="flex items-center gap-0 sm:gap-2" aria-label="Checkout progress">
      {STEPS.map((s, i) => {
        const done = i < index;
        const active = i === index;
        return (
          <li key={s.key} className="flex items-center">
            <div className="flex items-center gap-2">
              <span
                aria-hidden
                className={cn(
                  "flex h-7 w-7 items-center justify-center rounded-full border text-[11px] font-extrabold transition-colors",
                  done && "border-ink bg-ink text-fog",
                  active && "border-sun text-sun",
                  !done && !active && "border-line-strong text-faint"
                )}
              >
                {done ? <Check className="h-3.5 w-3.5" strokeWidth={2.5} /> : i + 1}
              </span>
              <span
                className={cn(
                  "hidden text-[10px] font-extrabold uppercase tracking-[0.16em] sm:inline",
                  active ? "text-ink" : done ? "text-ink-soft" : "text-faint"
                )}
              >
                {s.label}
              </span>
            </div>
            {i < STEPS.length - 1 ? <span aria-hidden className="mx-2 h-px w-4 bg-line-strong sm:w-8" /> : null}
          </li>
        );
      })}
    </ol>
  );
}

export function CheckoutClient() {
  const router = useRouter();
  const lines = useStore((s) => s.lines);
  const clearCart = useStore((s) => s.clear);

  const [step, setStep] = useState<Step>("customer");
  const [touched, setTouched] = useState<Partial<Record<Step, boolean>>>({});
  const [placing, setPlacing] = useState(false);

  const [customer, setCustomer] = useState({ firstName: "", lastName: "", email: "", phone: "" });
  const [address, setAddress] = useState({
    line1: "",
    line2: "",
    city: "",
    state: "",
    pin: "",
    country: DEFAULT_COUNTRY,
  });
  const [notes, setNotes] = useState("");

  const totals = calcTotals(lines);
  const orderInvalid = lines.some((l) => !validateCartLine(l).valid);

  const { customerErrors, addressErrors } = validateCheckout(customer, address);
  const showCustomerErrors = touched.customer;
  const showAddressErrors = touched.address;

  function next() {
    if (step === "customer" && hasErrors(customerErrors)) {
      setTouched((t) => ({ ...t, customer: true }));
      return;
    }
    if (step === "address" && hasErrors(addressErrors)) {
      setTouched((t) => ({ ...t, address: true }));
      return;
    }
    if (step === "customer") setStep("address");
    else if (step === "address") setStep("review");
    else if (step === "review") setStep("payment");
  }

  async function placeOrder() {
    if (orderInvalid || placing) return;
    const allValid = !hasErrors(customerErrors) && !hasErrors(addressErrors);
    if (!allValid) {
      setTouched({ customer: true, address: true });
      setStep("customer");
      return;
    }
    setPlacing(true);
    const order = createOrder({
      customer,
      shippingAddress: { ...address, country: address.country || DEFAULT_COUNTRY },
      lines,
      notes,
    });
    // Mirror to the server so the order appears in the admin portal.
    // Best-effort: local success is never blocked by a server failure.
    await submitOrderToServer(order);
    saveOrder(order);
    clearCart();
    router.push(`/order/success/${order.orderId}`);
  }

  const notifyReady = notificationsAvailable();

  if (lines.length === 0) {
    return (
      <div className="mx-auto flex w-full max-w-[1500px] flex-col items-center px-6 text-center">
        <p className="flex items-center gap-3 text-[10px] font-extrabold uppercase tracking-[0.3em] text-ink-soft">
          <span className="h-px w-8 bg-sun" aria-hidden />
          Checkout
        </p>
        <h1 className="mt-5 font-display text-[clamp(2.8rem,9vw,8rem)] uppercase leading-[0.85] tracking-[-0.02em] text-ink">
          Bag is empty
        </h1>
        <p className="mt-6 max-w-sm text-[15px] leading-relaxed text-ink-soft">
          Add a few pairs to your bag, then come back to finish your order.
        </p>
        <Link
          href="/shop"
          className="mt-10 bg-ink px-9 py-4 text-[11px] font-extrabold uppercase tracking-[0.24em] text-fog transition-colors hover:bg-sun"
        >
          Shop the collection
        </Link>
      </div>
    );
  }

  const SummaryAside = (
    <aside className="bg-paper p-8 lg:sticky lg:top-28">
      <h2 className="font-display text-2xl uppercase leading-none tracking-tight text-ink">Order summary</h2>
      <Link
        href="/cart"
        className="mt-2 inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[0.18em] text-ink-soft transition-colors hover:text-sun"
      >
        <PencilLine className="h-3.5 w-3.5" strokeWidth={2} /> Edit bag
      </Link>
      <ul className="mt-5 max-h-64 space-y-4 overflow-y-auto pr-1">
        {lines.map((l) => (
          <li key={l.key} className="flex items-center gap-4">
            <div className="relative h-16 w-16 shrink-0 overflow-hidden bg-stage">
              <Image src={l.image} alt={l.name} fill sizes="64px" className="blend-stage object-contain p-1" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate font-display text-base uppercase tracking-tight text-ink">{l.name}</p>
              <p className="text-xs text-faint">
                {formatSize(l.size)}
                {l.color ? ` · ${formatColor(l.color)}` : ""} · Qty {l.qty}
              </p>
            </div>
            <p className="font-display text-base tracking-tight text-ink">{formatINR(l.price * l.qty)}</p>
          </li>
        ))}
      </ul>
      <dl className="mt-6 space-y-2 border-t border-line pt-4 text-sm">
        <div className="flex justify-between text-ink-soft">
          <dt>Subtotal</dt>
          <dd>{formatINR(totals.subtotal)}</dd>
        </div>
        <div className="flex justify-between text-ink-soft">
          <dt>Shipping</dt>
          <dd className="text-ink-soft">{totals.shipping > 0 ? formatINR(totals.shipping) : "To be coordinated"}</dd>
        </div>
        {totals.discount > 0 ? (
          <div className="flex justify-between text-sun">
            <dt>Discount</dt>
            <dd>−{formatINR(totals.discount)}</dd>
          </div>
        ) : null}
      </dl>
      <div className="mt-4 flex justify-between border-t border-line pt-4">
        <span className="text-sm font-semibold text-ink">Total</span>
        <span className="font-display text-2xl tracking-tight text-ink">{formatINR(totals.total)}</span>
      </div>
      <p className="mt-3 text-[11px] leading-relaxed text-faint">
        No shipping charge is added at checkout — dispatch is coordinated personally after your order is confirmed.
      </p>
    </aside>
  );

  return (
    <div className="mx-auto w-full max-w-[1500px] px-6 sm:px-8 lg:px-14">
      <p className="flex items-center gap-3 text-[10px] font-extrabold uppercase tracking-[0.3em] text-ink-soft">
        <span className="h-px w-8 bg-sun" aria-hidden />
        Checkout
      </p>
      <h1 className="mt-3 font-display text-[clamp(2.6rem,7vw,7rem)] uppercase leading-[0.85] tracking-[-0.02em] text-ink">
        Checkout
      </h1>

      <div className="mt-8">
        <Stepper current={step} />
      </div>

      {orderInvalid ? (
        <div className="mt-8 flex items-start gap-3 border border-sun bg-sun/5 p-4">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-sun" strokeWidth={2} />
          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-sun">Some items need attention</p>
            <p className="mt-1 text-[12px] leading-relaxed text-ink-soft">
              One or more items in your bag couldn&apos;t be validated. Fix them in your cart before ordering.
            </p>
            <Link href="/cart" className="mt-2 inline-block border-b border-sun pb-0.5 text-[11px] font-extrabold uppercase tracking-[0.18em] text-sun">
              Go to cart
            </Link>
          </div>
        </div>
      ) : null}

      <div className="mt-10 grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-7">
          {step === "customer" ? (
            <form noValidate onSubmit={(e) => e.preventDefault()} className="grid gap-5 sm:grid-cols-2">
              <Field label="First name" error={showCustomerErrors ? customerErrors.firstName : undefined}>
                {(id) => (
                  <input
                    id={id}
                    value={customer.firstName}
                    onChange={(e) => setCustomer((c) => ({ ...c, firstName: e.target.value }))}
                    placeholder="First name"
                    maxLength={FIELD_MAX.firstName}
                    className={customerErrors.firstName ? inputErrCls : inputCls}
                    autoComplete="given-name"
                  />
                )}
              </Field>
              <Field label="Last name" error={showCustomerErrors ? customerErrors.lastName : undefined}>
                {(id) => (
                  <input
                    id={id}
                    value={customer.lastName}
                    onChange={(e) => setCustomer((c) => ({ ...c, lastName: e.target.value }))}
                    placeholder="Last name"
                    maxLength={FIELD_MAX.lastName}
                    className={customerErrors.lastName ? inputErrCls : inputCls}
                    autoComplete="family-name"
                  />
                )}
              </Field>
              <Field label="Email" error={showCustomerErrors ? customerErrors.email : undefined}>
                {(id) => (
                  <input
                    id={id}
                    type="email"
                    value={customer.email}
                    onChange={(e) => setCustomer((c) => ({ ...c, email: e.target.value }))}
                    placeholder="you@example.com"
                    maxLength={FIELD_MAX.email}
                    className={customerErrors.email ? inputErrCls : inputCls}
                    autoComplete="email"
                    inputMode="email"
                  />
                )}
              </Field>
              <Field label="Mobile number" error={showCustomerErrors ? customerErrors.phone : undefined}>
                {(id) => (
                  <input
                    id={id}
                    value={customer.phone}
                    onChange={(e) => setCustomer((c) => ({ ...c, phone: e.target.value }))}
                    placeholder="+91 …"
                    maxLength={FIELD_MAX.phone}
                    className={customerErrors.phone ? inputErrCls : inputCls}
                    autoComplete="tel"
                    inputMode="tel"
                  />
                )}
              </Field>
              <div className="sm:col-span-2">
                <button
                  type="button"
                  onClick={next}
                  className="w-full bg-ink px-7 py-4 text-[11px] font-extrabold uppercase tracking-[0.24em] text-fog transition-colors hover:bg-sun sm:w-auto"
                >
                  Continue to shipping
                </button>
              </div>
            </form>
          ) : null}

          {step === "address" ? (
            <form noValidate onSubmit={(e) => e.preventDefault()} className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <Field label="Address line 1" error={showAddressErrors ? addressErrors.line1 : undefined}>
                  {(id) => (
                    <input
                      id={id}
                      value={address.line1}
                      onChange={(e) => setAddress((a) => ({ ...a, line1: e.target.value }))}
                      placeholder="House no, street, area"
                      maxLength={FIELD_MAX.line1}
                      className={addressErrors.line1 ? inputErrCls : inputCls}
                      autoComplete="address-line1"
                    />
                  )}
                </Field>
              </div>
              <div className="sm:col-span-2">
                <Field label="Address line 2 (optional)" error={showAddressErrors ? addressErrors.line2 : undefined}>
                  {(id) => (
                    <input
                      id={id}
                      value={address.line2}
                      onChange={(e) => setAddress((a) => ({ ...a, line2: e.target.value }))}
                      placeholder="Landmark etc."
                      maxLength={FIELD_MAX.line2}
                      className={inputCls}
                      autoComplete="address-line2"
                    />
                  )}
                </Field>
              </div>
              <div className="sm:col-span-2 sm:max-w-md">
                <Field label="State / UT" error={showAddressErrors ? addressErrors.state : undefined}>
                  {(id) => (
                    <StateSelect
                      id={id}
                      value={address.state}
                      error={Boolean(showAddressErrors && addressErrors.state)}
                      onChange={(state) =>
                        setAddress((a) => ({
                          ...a,
                          state,
                          // Clear city when state changes if it was a suggestion from the old state
                          city: a.state && a.state !== state ? "" : a.city,
                        }))
                      }
                    />
                  )}
                </Field>
              </div>
              <Field label="City / town" error={showAddressErrors ? addressErrors.city : undefined}>
                {(id) => (
                  <CityCombobox
                    id={id}
                    value={address.city}
                    state={address.state}
                    maxLength={FIELD_MAX.city}
                    error={Boolean(showAddressErrors && addressErrors.city)}
                    onChange={(city) => setAddress((a) => ({ ...a, city }))}
                  />
                )}
              </Field>
              <Field label="PIN code" error={showAddressErrors ? addressErrors.pin : undefined}>
                {(id) => (
                  <input
                    id={id}
                    value={address.pin}
                    onChange={(e) => setAddress((a) => ({ ...a, pin: e.target.value.replace(/[^\d]/g, "").slice(0, 6) }))}
                    placeholder="6-digit"
                    inputMode="numeric"
                    pattern="[1-9][0-9]{5}"
                    maxLength={FIELD_MAX.pin}
                    className={addressErrors.pin ? inputErrCls : inputCls}
                    autoComplete="postal-code"
                  />
                )}
              </Field>
              <div className="sm:col-span-2">
                <Field label="Country" error={showAddressErrors ? addressErrors.country : undefined}>
                  {(id) => (
                    <select
                      id={id}
                      value={address.country}
                      onChange={(e) => setAddress((a) => ({ ...a, country: e.target.value }))}
                      className={addressErrors.country ? inputErrCls : inputCls}
                      autoComplete="country-name"
                    >
                      {COUNTRY_OPTIONS.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  )}
                </Field>
              </div>
              <div className="flex flex-wrap gap-3 sm:col-span-2">
                <button
                  type="button"
                  onClick={() => setStep("customer")}
                  className="border border-line-strong px-7 py-4 text-[11px] font-extrabold uppercase tracking-[0.24em] text-ink transition-colors hover:border-ink"
                >
                  Back
                </button>
                <button
                  type="button"
                  onClick={next}
                  className="bg-ink px-7 py-4 text-[11px] font-extrabold uppercase tracking-[0.24em] text-fog transition-colors hover:bg-sun"
                >
                  Continue to review
                </button>
              </div>
            </form>
          ) : null}

          {step === "review" ? (
            <div>
              <div className="grid gap-6 sm:grid-cols-2">
                <section className="border border-line bg-paper p-5">
                  <p className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-faint">Your details</p>
                  <p className="mt-2 text-sm leading-relaxed text-ink">
                    {customer.firstName} {customer.lastName}
                    <br />
                    {customer.email}
                    <br />
                    {customer.phone}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setTouched((t) => ({ ...t, customer: true }));
                      setStep("customer");
                    }}
                    className="mt-3 inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[0.18em] text-sun"
                  >
                    <PencilLine className="h-3.5 w-3.5" strokeWidth={2} /> Edit
                  </button>
                </section>
                <section className="border border-line bg-paper p-5">
                  <p className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-faint">Shipping to</p>
                  <p className="mt-2 text-sm leading-relaxed text-ink">
                    {address.line1}
                    {address.line2 ? <>, {address.line2}</> : null}
                    <br />
                    {address.city}, {address.state} — {address.pin}
                    <br />
                    {address.country}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setTouched((t) => ({ ...t, address: true }));
                      setStep("address");
                    }}
                    className="mt-3 inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[0.18em] text-sun"
                  >
                    <PencilLine className="h-3.5 w-3.5" strokeWidth={2} /> Edit
                  </button>
                </section>
              </div>

              <div className="mt-6 border border-line bg-paper p-5">
                <div className="flex items-baseline justify-between">
                  <p className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-faint">Items</p>
                  <span className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-faint">
                    {lines.reduce((n, l) => n + l.qty, 0)} item{lines.reduce((n, l) => n + l.qty, 0) === 1 ? "" : "s"}
                  </span>
                </div>
                <ul className="mt-4 divide-y divide-line">
                  {lines.map((l) => (
                    <li key={l.key} className="flex items-center gap-4 py-3">
                      <div className="relative h-14 w-14 shrink-0 overflow-hidden bg-stage">
                        <Image src={l.image} alt={l.name} fill sizes="56px" className="blend-stage object-contain p-1" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-display text-base uppercase tracking-tight text-ink">{l.name}</p>
                        <p className="text-xs text-faint">
                          {formatSize(l.size)}
                          {l.color ? ` · ${formatColor(l.color)}` : ""} · Qty {l.qty}
                        </p>
                      </div>
                      <p className="font-display text-base tracking-tight text-ink">{formatINR(l.price * l.qty)}</p>
                    </li>
                  ))}
                </ul>
                <label className="mt-4 block">
                  <span className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.16em] text-faint">
                    Order notes (optional)
                  </span>
                  <textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Anything we should know before dispatch?"
                    rows={2}
                    className={`${inputCls} resize-none`}
                  />
                </label>
              </div>

              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => setStep("address")}
                  className="border border-line-strong px-7 py-4 text-[11px] font-extrabold uppercase tracking-[0.24em] text-ink transition-colors hover:border-ink"
                >
                  Back
                </button>
                <button
                  type="button"
                  onClick={next}
                  className="bg-ink px-7 py-4 text-[11px] font-extrabold uppercase tracking-[0.24em] text-fog transition-colors hover:bg-sun"
                >
                  Continue to payment
                </button>
              </div>
            </div>
          ) : null}

          {step === "payment" ? (
            <div>
              <section className="border border-line bg-paper p-5 sm:p-8">
                <div className="flex items-center gap-3">
                  <Lock className="h-4 w-4 text-sun" strokeWidth={2} />
                  <h2 className="font-display text-xl uppercase tracking-tight text-ink">Payment</h2>
                </div>
                <p className="mt-4 max-w-xl text-sm leading-relaxed text-ink-soft">
                  Payment gateway will be available here. No payment is taken online today — our team coordinates
                  payment and delivery personally once your order is confirmed.
                </p>
                <div className="mt-5 grid gap-2 sm:grid-cols-3">
                  {["UPI", "Net banking", "Cards"].map((m) => (
                    <div
                      key={m}
                      className="border border-dashed border-line-strong px-4 py-3 text-center text-[11px] font-extrabold uppercase tracking-[0.16em] text-faint"
                    >
                      {m}
                    </div>
                  ))}
                </div>
                <p className="mt-4 text-[11px] leading-relaxed text-faint">
                  Your order will be recorded with payment status{" "}
                  <span className="text-ink-soft">“pending”</span> until confirmed with our team.
                </p>
              </section>

              <section className="mt-5 border border-line bg-paper p-5 sm:p-8">
                <div className="flex items-center gap-3">
                  <ShieldCheck className="h-4 w-4 text-sun" strokeWidth={2} />
                  <h2 className="font-display text-xl uppercase tracking-tight text-ink">Confirm &amp; place order</h2>
                </div>
                <p className="mt-3 max-w-xl text-sm leading-relaxed text-ink-soft">
                  By placing this order you agree to our{" "}
                  <Link href="/shipping" className="text-ink underline decoration-sun underline-offset-2 hover:text-sun">
                    shipping
                  </Link>{" "}
                  and{" "}
                  <Link href="/returns" className="text-ink underline decoration-sun underline-offset-2 hover:text-sun">
                    returns
                  </Link>{" "}
                  policies.
                  {notifyReady
                    ? " You will receive a confirmation on your email and WhatsApp."
                    : " Your order confirmation will be sent to your email and WhatsApp."}
                </p>
                <button
                  type="button"
                  disabled={orderInvalid || placing}
                  onClick={placeOrder}
                  className="mt-6 flex w-full items-center justify-center gap-2.5 bg-sun px-7 py-4 text-[11px] font-extrabold uppercase tracking-[0.24em] text-white transition-colors hover:bg-sun-deep disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-sun sm:w-auto"
                >
                  {placing ? "Placing your order…" : "Place order"}
                </button>
                <p className="mt-3 text-[11px] leading-relaxed text-faint">
                  Nothing is charged on this screen. You can follow your order at{" "}
                  <span className="text-ink-soft">/track-order</span> with your order number.
                </p>
              </section>

              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => setStep("review")}
                  className="border border-line-strong px-7 py-4 text-[11px] font-extrabold uppercase tracking-[0.24em] text-ink transition-colors hover:border-ink"
                >
                  Back to review
                </button>
              </div>
            </div>
          ) : null}

          <div className="mt-8 border-t border-line pt-6">
            <a
              href="https://wa.me/919816422782"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-[0.18em] text-ink-soft transition-colors hover:text-sun"
            >
              <MessageCircle className="h-4 w-4" strokeWidth={1.8} /> Questions? Message us on WhatsApp
            </a>
            <p className="mt-3 max-w-md text-[11px] leading-relaxed text-faint">
              Prefer to coordinate directly? Reach the Sunny team on {brand.phoneDisplay} or {brand.email}.
            </p>
          </div>
        </div>

        <div className="lg:col-span-5">{SummaryAside}</div>
      </div>
    </div>
  );
}