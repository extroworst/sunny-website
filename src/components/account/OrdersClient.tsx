"use client";

import Link from "next/link";
import { useMemo } from "react";
import { ArrowUpRight } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { getOrdersByEmail, formatOrderId, formatOrderDate } from "@/lib/order";
import { formatINR } from "@/lib/format";
import { AccountNav } from "./AccountNav";
import { AccountScreen, CheckingSession, DevNote, SignInPrompt } from "./ui";

export function OrdersClient() {
  const { status, user } = useAuth();
  // Recompute when the session resolves: useState(() => ...) would capture the
  // initial "loading" snapshot ([]) and never update after refresh/login.
  const orders = useMemo(
    () => (status === "authenticated" && user ? getOrdersByEmail(user.email) : []),
    [status, user],
  );

  if (status === "loading") return <CheckingSession />;

  if (status === "authenticated" && user) {
    return (
      <AccountScreen
        eyebrow="Account"
        title="My orders."
        sub={`Orders linked to ${user.email}.`}
      >
        <AccountNav active="orders" />
        <div className="mt-10">
          {orders.length === 0 ? (
            <div className="border border-line bg-white p-8 lg:p-10">
              <p className="font-display text-2xl uppercase tracking-tight text-ink">No orders yet</p>
              <p className="mt-3 max-w-lg text-sm leading-relaxed text-ink-soft">
                Orders you place while signed in will appear here, with their status and total. Guest orders aren&apos;t
                linked to an account — track those by order number.
              </p>
              <Link
                href="/shop"
                className="group mt-6 inline-flex items-center gap-1.5 text-[12px] font-extrabold uppercase tracking-[0.16em] text-ink transition-colors hover:text-sun"
              >
                Start shopping
                <span className="transition-transform group-hover:translate-x-1">
                  <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={2} />
                </span>
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-line border-y border-line">
              {orders.map((o) => (
                <li key={o.orderId} className="grid gap-4 py-6 sm:grid-cols-[1fr_auto] sm:items-start lg:grid-cols-[1.2fr_1fr_1fr_auto]">
                  <div>
                    <Link
                      href={`/orders/${o.orderId}`}
                      className="font-display text-lg uppercase tracking-tight text-ink transition-colors hover:text-sun"
                    >
                      {formatOrderId(o.orderId)}
                    </Link>
                    <p className="mt-1 text-[13px] text-ink-soft">{formatOrderDate(o.createdAt)}</p>
                  </div>
                  <div>
                    <p className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-faint">Items</p>
                    <p className="mt-1 text-sm text-ink">
                      {o.items.reduce((n, i) => n + i.quantity, 0)} in {o.items.length} line{o.items.length === 1 ? "" : "s"}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-faint">Total</p>
                    <p className="mt-1 text-sm font-bold text-ink">{formatINR(o.total)}</p>
                  </div>
                  <div className="flex flex-col items-start gap-1.5 sm:items-end">
                    <span className="border border-line-strong px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-[0.16em] text-ink-soft">
                      {o.fulfillmentStatus}
                    </span>
                    <Link
                      href={`/orders/${o.orderId}`}
                      className="inline-flex items-center gap-1 text-[11px] font-extrabold uppercase tracking-[0.16em] text-ink-soft transition-colors hover:text-sun"
                    >
                      View order <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={2} />
                    </Link>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
        <DevNote>Order history is currently stored on this device, matched to your account email.</DevNote>
      </AccountScreen>
    );
  }

  return (
    <AccountScreen eyebrow="Account" title="My orders." sub="Review the orders you’ve placed as a signed-in customer.">
      <SignInPrompt />
    </AccountScreen>
  );
}