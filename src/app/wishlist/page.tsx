import type { Metadata } from "next";
import { WishlistClient } from "@/components/wishlist/WishlistClient";

export const metadata: Metadata = {
  title: "Wishlist — Sunny Footwear",
  description: "Your saved Sunny Footwear pairs.",
  robots: { index: false, follow: false },
};

export default function WishlistPage() {
  return (
    <div className="min-h-screen bg-fog pb-24 pt-28 lg:pt-36">
      <div className="mx-auto w-full max-w-[1500px] px-6 sm:px-8 lg:px-14">
        <WishlistClient />
      </div>
    </div>
  );
}