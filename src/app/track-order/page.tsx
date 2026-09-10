import type { Metadata } from "next";
import { TrackOrderClient } from "@/components/order/TrackOrderClient";

export const metadata: Metadata = {
  title: "Track your order — Sunny Footwear",
  description: "Track your Sunny Footwear order status with your order number.",
};

export default async function TrackOrderPage({
  searchParams,
}: {
  searchParams: Promise<{ orderId?: string }>;
}) {
  const params = await searchParams;
  const initialOrderId = (params.orderId ?? "").trim().toUpperCase();
  return (
    <div className="min-h-screen bg-fog pb-24 pt-28 lg:pt-36">
      <div className="mx-auto w-full max-w-[1500px] px-6 sm:px-8 lg:px-14">
        <header className="mb-10">
          <p className="flex items-center gap-3 text-[10px] font-extrabold uppercase tracking-[0.3em] text-ink-soft">
            <span className="h-px w-8 bg-sun" aria-hidden />
            Track order
          </p>
          <h1 className="mt-4 font-display text-[clamp(2.8rem,8vw,7rem)] uppercase leading-[0.85] tracking-[-0.02em] text-ink">
            Where&apos;s
            <br />
            your pair<span className="text-sun">?</span>
          </h1>
          <p className="mt-6 max-w-xl text-[15px] leading-relaxed text-ink-soft">
            Enter your order number to see the latest status. Tracking is updated by our team after dispatch.
          </p>
        </header>
        <TrackOrderClient initialOrderId={initialOrderId} />
      </div>
    </div>
  );
}