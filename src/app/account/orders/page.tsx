import type { Metadata } from "next";
import { OrdersClient } from "@/components/account/OrdersClient";

export const metadata: Metadata = {
  title: "My orders",
  robots: {
    index: false,
    follow: false,
  },
};

export default function OrdersPage() {
  return (
    <div className="min-h-screen bg-fog pb-24 pt-28 lg:pt-36">
      <OrdersClient />
    </div>
  );
}