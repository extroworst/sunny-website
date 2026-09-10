"use client";

import Image from "next/image";
import Link from "next/link";
import { MapPin, Package, Truck, User } from "lucide-react";
import { useOrder, formatOrderId, formatOrderDate, formatOrderTime, type Order } from "@/lib/order";
import { OrderTimeline, orderCurrentStep } from "@/components/order/OrderTimeline";
import { formatINR, formatSize, formatColor } from "@/lib/format";
import { cn } from "@/lib/cn";

const PAYMENT_LABELS: Record<Order["paymentStatus"], string> = {
  pending: "Payment pending",
  paid: "Paid",
  failed: "Payment failed",
  refunded: "Refunded",
};

export function OrderDetailView({ orderId }: { orderId: string }) {
  const order = useOrder(orderId);

  if (order === undefined) {
    return (
      <div className="mx-auto w-full max-w-3xl">
        <div className="space-y-3" aria-hidden>
          <div className="h-10 w-3/4 animate-pulse bg-line" />
          <div className="h-4 w-1/2 animate-pulse bg-line" />
          <div className="mt-6 h-40 animate-pulse bg-line" />
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="mx-auto w-full max-w-3xl">
        <p className="text-[10px] font-extrabold uppercase tracking-[0.3em] text-ink-soft">Order not found</p>
        <h1 className="mt-4 font-display text-[clamp(2.4rem,6vw,5rem)] uppercase leading-[0.9] tracking-[-0.02em] text-ink">
          We couldn’t find that order
        </h1>
        <p className="mt-5 max-w-md text-[15px] leading-relaxed text-ink-soft">
          Orders are looked up by order number on this device. Double-check the number or contact the team below.
        </p>
        <div className="mt-8 flex flex-wrap gap-4">
          <Link href="/track-order" className="bg-ink px-8 py-4 text-[11px] font-extrabold uppercase tracking-[0.22em] text-fog transition-colors hover:bg-sun">
            Track an order
          </Link>
          <Link href="/contact" className="border border-ink px-8 py-4 text-[11px] font-extrabold uppercase tracking-[0.22em] text-ink transition-colors hover:bg-ink hover:text-fog">
            Contact support
          </Link>
        </div>
      </div>
    );
  }

  return <OrderDetail order={order} />;
}

export function OrderDetail({ order }: { order: Order }) {
  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-6">
        <div>
          <p className="text-[10px] font-extrabold uppercase tracking-[0.3em] text-ink-soft">Order</p>
          <h1 className="mt-2 font-display text-[clamp(2rem,5vw,4rem)] uppercase leading-[0.9] tracking-[-0.02em] text-ink">
            {formatOrderId(order.orderId)}
          </h1>
          <p className="mt-2 text-[13px] text-ink-soft">
            Placed {formatOrderDate(order.createdAt)} at {formatOrderTime(order.createdAt)}
          </p>
        </div>
        <div className="flex flex-col items-start gap-2 sm:items-end">
          <span className="inline-flex items-center gap-2 border border-line-strong px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.18em] text-ink">
            <span className="h-1.5 w-1.5 rounded-full bg-sun" aria-hidden /> {orderCurrentStep(order)}
          </span>
          <span className={cn("text-[10px] font-extrabold uppercase tracking-[0.18em] text-ink-soft")}>
            {PAYMENT_LABELS[order.paymentStatus]}
          </span>
        </div>
      </header>

      <section className="grid gap-8 lg:grid-cols-2">
        <OrderTimeline order={order} />
        <div className="space-y-4">
          <div className="border border-line bg-paper p-5">
            <p className="flex items-center gap-2 text-[10px] font-extrabold uppercase tracking-[0.2em] text-faint">
              <Truck className="h-3.5 w-3.5" strokeWidth={2} /> Tracking
            </p>
            {order.trackingId ? (
              <div className="mt-2 text-sm leading-relaxed text-ink">
                {order.trackingUrl ? (
                  <a href={order.trackingUrl} target="_blank" rel="noopener noreferrer" className="text-ink underline decoration-sun underline-offset-2 hover:text-sun">
                    Track {order.trackingId}
                  </a>
                ) : (
                  order.trackingId
                )}
              </div>
            ) : (
              <p className="mt-2 text-sm leading-relaxed text-ink-soft">
                Tracking information will appear here once your order ships.
              </p>
            )}
          </div>

          <div className="border border-line bg-paper p-5">
            <p className="flex items-center gap-2 text-[10px] font-extrabold uppercase tracking-[0.2em] text-faint">
              <MapPin className="h-3.5 w-3.5" strokeWidth={2} /> Shipping address
            </p>
            <p className="mt-2 text-sm leading-relaxed text-ink">
              {order.customer.firstName} {order.customer.lastName}
              <br />
              {order.shippingAddress.line1}
              {order.shippingAddress.line2 ? <>, {order.shippingAddress.line2}</> : null}
              <br />
              {order.shippingAddress.city}, {order.shippingAddress.state} — {order.shippingAddress.pin}
              <br />
              {order.shippingAddress.country}
            </p>
          </div>

          <div className="border border-line bg-paper p-5">
            <p className="flex items-center gap-2 text-[10px] font-extrabold uppercase tracking-[0.2em] text-faint">
              <User className="h-3.5 w-3.5" strokeWidth={2} /> Contact
            </p>
            <p className="mt-2 text-sm leading-relaxed text-ink">
              {order.customer.email}
              <br />
              {order.customer.phone}
            </p>
          </div>
        </div>
      </section>

      <section className="border border-line bg-paper">
        <div className="flex items-center justify-between border-b border-line px-5 py-4 sm:px-8">
          <p className="flex items-center gap-2 text-[10px] font-extrabold uppercase tracking-[0.2em] text-faint">
            <Package className="h-3.5 w-3.5" strokeWidth={2} /> Items
          </p>
          <span className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-faint">
            {order.items.reduce((n, i) => n + i.quantity, 0)} item{order.items.reduce((n, i) => n + i.quantity, 0) === 1 ? "" : "s"}
          </span>
        </div>
        <ul className="divide-y divide-line px-5 sm:px-8">
          {order.items.map((i, idx) => (
            <li key={`${i.slug}-${idx}`} className="flex items-center gap-4 py-4">
              <div className="relative h-16 w-16 shrink-0 overflow-hidden bg-stage">
                <Image src={i.image} alt={i.productName} fill sizes="64px" className="blend-stage object-contain p-1" />
              </div>
              <div className="min-w-0 flex-1">
                <Link href={`/product/${i.slug}`} className="truncate font-display text-base uppercase tracking-tight text-ink hover:text-sun">
                  {i.productName}
                </Link>
                <p className="text-xs text-faint">
                  {formatSize(i.selectedSize)}
                  {i.selectedColor ? ` · ${formatColor(i.selectedColor)}` : ""} · Qty {i.quantity}
                </p>
              </div>
              <p className="font-display text-base tracking-tight text-ink">{formatINR(i.lineTotal)}</p>
            </li>
          ))}
        </ul>
        <dl className="space-y-2.5 border-t border-line px-5 py-5 text-sm sm:px-8">
          <div className="flex justify-between text-ink-soft">
            <dt>Subtotal</dt>
            <dd>{formatINR(order.subtotal)}</dd>
          </div>
          <div className="flex justify-between text-ink-soft">
            <dt>Shipping</dt>
            <dd>{order.shipping > 0 ? formatINR(order.shipping) : "To be coordinated"}</dd>
          </div>
          {order.discount > 0 ? (
            <div className="flex justify-between text-sun">
              <dt>Discount</dt>
              <dd>−{formatINR(order.discount)}</dd>
            </div>
          ) : null}
          <div className="flex justify-between border-t border-line pt-3 text-base font-semibold text-ink">
            <dt>Total</dt>
            <dd className="font-display text-2xl tracking-tight">{formatINR(order.total)}</dd>
          </div>
        </dl>
      </section>

      {order.paymentStatus === "pending" ? (
        <p className="text-[12px] leading-relaxed text-ink-soft">
          No payment was taken online. Our team will contact you on {order.customer.phone} to confirm your order and
          coordinate payment and delivery.
        </p>
      ) : null}
    </div>
  );
}