import type { Metadata } from "next";
import { ForgotPasswordClient } from "@/components/account/ForgotPasswordClient";

export const metadata: Metadata = {
  title: "Forgot password",
  robots: {
    index: false,
    follow: false,
  },
};

export default function ForgotPasswordPage() {
  return (
    <div className="min-h-screen bg-fog pb-24 pt-28 lg:pt-36">
      <ForgotPasswordClient />
    </div>
  );
}