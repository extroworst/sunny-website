import type { Metadata } from "next";
import { AccountClient } from "@/components/account/AccountClient";

export const metadata: Metadata = {
  title: "Account",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AccountPage() {
  return (
    <div className="min-h-screen bg-fog pb-24 pt-28 lg:pt-36">
      <AccountClient />
    </div>
  );
}