import type { Metadata } from "next";
import { Hero } from "@/components/home/Hero";
import { BrandMarquee } from "@/components/home/BrandMarquee";
import { NewNow } from "@/components/home/NewNow";
import { Categories } from "@/components/home/Categories";
import { Campaign } from "@/components/home/Campaign";
import { Bestsellers } from "@/components/home/Bestsellers";
import { MoveGallery } from "@/components/home/MoveGallery";
import { Manifesto } from "@/components/home/Manifesto";
import { FloatSection } from "@/components/home/FloatSection";
import { Story } from "@/components/home/Story";
import { SocialStrip } from "@/components/home/SocialStrip";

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

export default function HomePage() {
  return (
    <>
      <Hero />
      <BrandMarquee />
      <NewNow />
      <Categories />
      <Campaign />
      <Bestsellers />
      <MoveGallery />
      <Manifesto />
      <FloatSection />
      <Story />
      <SocialStrip />
    </>
  );
}