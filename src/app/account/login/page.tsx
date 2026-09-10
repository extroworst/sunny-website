import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginClient } from "@/components/account/LoginClient";

export const metadata: Metadata = {
  title: "Login",
  robots: {
    index: false,
    follow: false,
  },
};

export default function LoginPage() {
  return (
    <div className="min-h-screen bg-fog pb-24 pt-28 lg:pt-36">
      <Suspense>
        <LoginClient />
      </Suspense>
    </div>
  );
}
