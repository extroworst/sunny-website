import type { Metadata } from "next";
import { DetailsClient } from "@/components/account/DetailsClient";

export const metadata: Metadata = {
  title: "Account details",
  robots: {
    index: false,
    follow: false,
  },
};

export default function DetailsPage() {
  return (
    <div className="min-h-screen bg-fog pb-24 pt-28 lg:pt-36">
      <DetailsClient />
    </div>
  );
}