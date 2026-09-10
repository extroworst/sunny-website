import type { Metadata } from "next";
import { AddressesClient } from "@/components/account/AddressesClient";

export const metadata: Metadata = {
  title: "Saved addresses",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AddressesPage() {
  return (
    <div className="min-h-screen bg-fog pb-24 pt-28 lg:pt-36">
      <AddressesClient />
    </div>
  );
}