import type { Metadata } from "next";
import { SupportPage } from "@/components/site/SupportPage";

export const metadata: Metadata = {
  title: "Returns — Sunny Footwear",
};

export default function ReturnsPage() {
  return (
    <SupportPage
      title="Returns"
      body={
        <>
          <p>
            We stand behind every pair that ships from our factory. If something isn&apos;t right with your order, tell
            us — our team will work out the best solution, including returns where applicable.
          </p>
          <p className="mt-5">
            Most return queries are resolved in a day or two. Just reach out with your order details and we&apos;ll take
            it from there.
          </p>
        </>
      }
    />
  );
}