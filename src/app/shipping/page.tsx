import type { Metadata } from "next";
import { SupportPage } from "@/components/site/SupportPage";

export const metadata: Metadata = {
  title: "Shipping — Sunny Footwear",
};

export default function ShippingPage() {
  return (
    <SupportPage
      title="Shipping"
      body={
        <>
          <p>
            We currently coordinate deliveries on a personal basis — after your order is confirmed you&apos;ll receive
            details of delivery timelines and any shipping charges directly from our team.
          </p>
          <p className="mt-5">
            Dispatch is from our factory in Himachal Pradesh, so orders are packaged and sent from source to reach you
            as quickly as possible.
          </p>
        </>
      }
    />
  );
}