import type { Metadata } from "next";
import { RegisterClient } from "@/components/account/RegisterClient";

export const metadata: Metadata = {
  title: "Create account",
  robots: {
    index: false,
    follow: false,
  },
};

export default function RegisterPage() {
  return (
    <div className="min-h-screen bg-fog pb-24 pt-28 lg:pt-36">
      <RegisterClient />
    </div>
  );
}