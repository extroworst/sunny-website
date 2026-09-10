import type { Metadata } from "next";
import { OrderConfirmation } from "@/components/order/OrderConfirmation";

export const metadata: Metadata = {
  title: "Order confirmed — Sunny Footwear",
  description: "Your Sunny Footwear order has been placed.",
  robots: { index: false, follow: false },
};

export default async function OrderSuccessPage({ params }: { params: Promise<{ orderId: string }> }) {
  const { orderId } = await params;
  return (
    <div className="min-h-screen bg-fog pb-24 pt-28 lg:pt-36">
      <div className="mx-auto w-full max-w-[1500px] px-6 sm:px-8 lg:px-14">
        <OrderConfirmation orderId={decodeURIComponent(orderId)} />
      </div>
    </div>
  );
}