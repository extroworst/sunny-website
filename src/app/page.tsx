import type { Metadata } from "next";
import { Hero } from "@/components/home/Hero";
import { Categories } from "@/components/home/Categories";
import { NewNow } from "@/components/home/NewNow";
import { Bestsellers } from "@/components/home/Bestsellers";
import { MoveGallery } from "@/components/home/MoveGallery";
import { Manifesto } from "@/components/home/Manifesto";
import { Story } from "@/components/home/Story";
import { Featured } from "@/components/home/Featured";
import { EditorialBanner } from "@/components/home/EditorialBanner";
import { Newsletter } from "@/components/home/Newsletter";
import { getStorefrontCatalog } from "@/lib/server/catalog";

export const metadata: Metadata = {
  title: "For Every Move — Shoes, Sliders & Flip-flops",
  description:
    "Made in India. Step into comfort & style with Sunny Footwear — sliders, flip-flops, shoes and school shoes for men, women and kids.",
  openGraph: {
    title: "Sunny Footwear — For Every Move",
    description:
      "Quality footwear for every step. Fresh sliders, flip-flops, sneakers and school shoes for men, women and kids.",
  },
};

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const catalog = await getStorefrontCatalog();

  return (
    <>
      <Hero />
      <Categories />
      <NewNow products={catalog} totalCount={catalog.length} />
      <Bestsellers products={catalog} />
      <MoveGallery />
      <Manifesto />
      <Story />
      <Featured products={catalog} />
      <EditorialBanner />
      <Newsletter />
    </>
  );
}
