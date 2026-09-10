"use client";

import Link from "next/link";
import { Check, Package, Truck } from "lucide-react";
import { useOrder, formatOrderId } from "@/lib/order";
import { formatINR } from "@/lib/format";

export function OrderConfirmation({ orderId }: { orderId: string }) {
  const order = useOrder(orderId);

  if (order === undefined) {
    return (
      <div className="mx-auto w-full max-w-2xl space-y-3" aria-hidden>
        <div className="h-16 w-16 animate-pulse rounded-full bg-line" />
        <div className="h-10 w-2/3 animate-pulse bg-line" />
        <div className="h-4 w-1/2 animate-pulse bg-line" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="mx-auto flex w-full max-w-2xl flex-col items-center text-center">
        <h1 className="font-display text-[clamp(2.4rem,7vw,5rem)] uppercase leading-[0.9] tracking-[-0.02em] text-ink">
          Order not found
        </h1>
        <p className="mt-5 max-w-md text-[15px] leading-relaxed text-ink-soft">
          We couldn&apos;t find that order on this device. If you just placed it, your order is saved in the browser you
          checked out from.
        </p>
        <Link
          href="/track-order"
          className="mt-8 inline-block bg-ink px-9 py-4 text-[11px] font-extrabold uppercase tracking-[0.24em] text-fog transition-colors hover:bg-sun"
        >
          Track your order
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-2xl">
      <div className="flex flex-col items-center text-center">
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-sun text-white" aria-hidden>
          <Check className="h-8 w-8" strokeWidth={2.5} />
        </span>
        <p className="mt-6 flex items-center gap-3 text-[10px] font-extrabold uppercase tracking-[0.3em] text-ink-soft">
          <span className="h-px w-8 bg-sun" aria-hidden /> Order confirmed
        </p>
        <h1 className="mt-4 font-display text-[clamp(2.6rem,8vw,6rem)] uppercase leading-[0.85] tracking-[-0.02em] text-ink">
          Thank you
          <br />
          <span className="text-sun">stay sunny.</span>
        </h1>
        <p className="mt-5 text-[15px] leading-relaxed text-ink-soft">
          Your order{" "}
          <span className="font-bold text-ink">{formatOrderId(order.orderId)}</span> has been placed. No payment was
          taken online — our team will contact you on {order.customer.phone} to confirm payment and delivery.
        </p>
        <p className="mt-3 max-w-md text-[12px] leading-relaxed text-faint">
          Your order confirmation will be sent to your email and WhatsApp.
        </p>
      </div>

      <div className="mt-10 border border-line bg-paper p-6 sm:p-8">
        <div className="flex items-center justify-between">
          <p className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-faint">Order summary</p>
          <p className="font-display text-xl tracking-tight text-ink">{formatINR(order.total)}</p>
        </div>
        <ul className="mt-5 space-y-3">
          {order.items.map((i, idx) => (
            <li key={`${i.slug}-${idx}`} className="flex items-center justify-between gap-4 text-sm">
              <span className="min-w-0 truncate text-ink">
                {i.productName} <span className="text-faint">× {i.quantity}</span>
              </span>
              <span className="text-ink-soft">{formatINR(i.lineTotal)}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Link
          href={`/track-order?orderId=${encodeURIComponent(order.orderId)}`}
          className="inline-flex items-center justify-center gap-2.5 bg-ink px-9 py-4 text-[11px] font-extrabold uppercase tracking-[0.22em] text-fog transition-colors hover:bg-sun"
        >
          <Truck className="h-4 w-4" strokeWidth={2} /> Track your order
        </Link>
        <Link
          href={`/orders/${encodeURIComponent(order.orderId)}`}
          className="inline-flex items-center justify-center gap-2.5 border border-ink px-9 py-4 text-[11px] font-extrabold uppercase tracking-[0.22em] text-ink transition-colors hover:bg-ink hover:text-fog"
        >
          <Package className="h-4 w-4" strokeWidth={2} /> View order details
        </Link>
      </div>

      <p className="mt-6 text-center text-[11px] leading-relaxed text-faint">
        Save your order number {formatOrderId(order.orderId)} — you&apos;ll need it to track your order.
      </p>
    </div>
  );
}