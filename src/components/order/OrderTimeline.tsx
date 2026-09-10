import type { FulfillmentStatus, Order } from "@/lib/order";
import { cn } from "@/lib/cn";
import { Check } from "lucide-react";

const STEPS: { key: FulfillmentStatus; label: string; hint: string }[] = [
  { key: "pending", label: "Order placed", hint: "We received your order." },
  { key: "confirmed", label: "Confirmed", hint: "Order verified by our team." },
  { key: "processing", label: "Processing", hint: "Being packed in Himachal." },
  { key: "shipped", label: "Shipped", hint: "On its way to you." },
  { key: "delivered", label: "Delivered", hint: "Enjoy your Sunny pair." },
];

export function orderStatusLabel(status: FulfillmentStatus): string {
  if (status === "cancelled") return "Cancelled";
  return STEPS.find((s) => s.key === status)?.label ?? "Order placed";
}

export function OrderTimeline({ order }: { order: Order }) {
  if (order.fulfillmentStatus === "cancelled") {
    return (
      <div className="border border-line bg-paper p-5 text-sm leading-relaxed text-ink-soft">
        <p className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-sun">Order cancelled</p>
        <p className="mt-2">
          This order was cancelled. If you paid anything, a refund will be coordinated with our team.
        </p>
      </div>
    );
  }
  const currentIndex = STEPS.findIndex((s) => s.key === order.fulfillmentStatus);
  const reached = currentIndex === -1 ? STEPS.length : currentIndex;
  return (
    <ol className="relative">
      <div className="absolute bottom-2 left-4 top-2 w-px bg-line-strong sm:left-1/2 sm:top-7 sm:bottom-7 sm:w-px sm:-translate-x-px" aria-hidden />
      {STEPS.map((s, i) => {
        const isReached = i <= reached;
        const isCurrent = i === reached;
        return (
          <li
            key={s.key}
            className={cn("relative flex gap-4 pb-6 last:pb-0 sm:items-center", i % 2 === 0 ? "sm:flex-row" : "sm:flex-row-reverse")}
          >
            <span
              aria-hidden
              className={cn(
                "relative z-10 mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border sm:mt-0",
                isReached ? "border-sun bg-sun text-white" : "border-line-strong bg-fog text-faint"
              )}
            >
              {isReached ? <Check className="h-4 w-4" strokeWidth={2.5} /> : <span className="h-1.5 w-1.5 rounded-full bg-current" />}
            </span>
            <div className={cn("min-w-0", i % 2 === 0 ? "sm:pr-20 sm:text-right" : "sm:pl-20")}>
              <p className={cn("text-[11px] font-extrabold uppercase tracking-[0.18em]", isCurrent ? "text-ink" : isReached ? "text-ink-soft" : "text-faint")}>
                {s.label}
              </p>
              <p className={cn("mt-0.5 text-[12px]", isReached ? "text-ink-soft" : "text-faint")}>{s.hint}</p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

export function orderCurrentStep(order: Order): string {
  return orderStatusLabel(order.fulfillmentStatus);
}