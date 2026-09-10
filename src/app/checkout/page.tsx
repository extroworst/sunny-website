import type { Metadata } from "next";
import { CheckoutClient } from "@/components/checkout/CheckoutClient";

export const metadata: Metadata = {
  title: "Checkout — Sunny Footwear",
  description: "Secure checkout for your Sunny Footwear order — your details, shipping address, review and payment.",
  robots: { index: false, follow: false },
};

export default function CheckoutPage() {
  return (
    <div className="min-h-screen bg-fog pb-24 pt-28 lg:pt-36">
      <CheckoutClient />
    </div>
  );
}