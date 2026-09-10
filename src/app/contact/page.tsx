import type { Metadata } from "next";
import { ContactClient } from "@/components/contact/ContactClient";

export const metadata: Metadata = {
  title: "Contact Sunny Footwear",
  description: "Get in touch with Sunny Footwear — call, email or message us. RM Industries, Himachal Pradesh.",
};

export default function ContactPage() {
  return (
    <div className="min-h-screen bg-fog pb-24 pt-28 lg:pt-36">
      <ContactClient />
    </div>
  );
}