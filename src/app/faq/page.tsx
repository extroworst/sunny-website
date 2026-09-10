import type { Metadata } from "next";
import { SupportPage } from "@/components/site/SupportPage";

export const metadata: Metadata = {
  title: "FAQ — Sunny Footwear",
};

export default function FaqPage() {
  return (
    <SupportPage
      title="FAQ"
      body={
        <>
          <ul className="space-y-6">
            <li>
              <h2 className="font-display text-base font-semibold uppercase tracking-tight text-ink">
                How do I order?
              </h2>
              <p className="mt-2">
                Add styles to your bag on the website, then go to checkout and send your order as a WhatsApp message.
                Our team confirms pricing, delivery and payment options with you directly.
              </p>
            </li>
            <li>
              <h2 className="font-display text-base font-semibold uppercase tracking-tight text-ink">
                Which sizes are available?
              </h2>
              <p className="mt-2">
                UK sizing across kids and adults — the exact size range for each style is listed on its product page.
              </p>
            </li>
            <li>
              <h2 className="font-display text-base font-semibold uppercase tracking-tight text-ink">
                Where are your products made?
              </h2>
              <p className="mt-2">
                Everything is made in our own factories in Himachal Pradesh — two manufacturing units producing for men,
                women and children.
              </p>
            </li>
            <li>
              <h2 className="font-display text-base font-semibold uppercase tracking-tight text-ink">
                Do you have bulk or trade enquiries?
              </h2>
              <p className="mt-2">
                Yes — the factory team handles bulk and trade orders. Contact us from the contact page with a brief of
                what you need.
              </p>
            </li>
          </ul>
        </>
      }
    />
  );
}