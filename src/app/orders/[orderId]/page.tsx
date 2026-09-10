import type { Metadata } from "next";
import { OrderDetailView } from "@/components/order/OrderDetailView";
import { Container } from "@/components/ui";

export const metadata: Metadata = {
  title: "Order details — Sunny Footwear",
  description: "View your Sunny Footwear order.",
  robots: { index: false, follow: false },
};

export default async function OrderPage({ params }: { params: Promise<{ orderId: string }> }) {
  const { orderId } = await params;
  return (
    <div className="min-h-screen bg-fog pb-24 pt-28 lg:pt-36">
      <Container>
        <OrderDetailView orderId={decodeURIComponent(orderId)} />
      </Container>
    </div>
  );
}