import type { Metadata, Viewport } from "next";
import { Anton, Manrope } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/Providers";
import { brand } from "@/lib/brand";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { CartDrawer } from "@/components/site/CartDrawer";
import { SearchOverlay } from "@/components/site/SearchOverlay";
import { MobileMenu } from "@/components/site/MobileMenu";
import { SmoothScroll } from "@/components/SmoothScroll";
import { Cursor } from "@/components/Cursor";
import { Intro } from "@/components/Intro";
import { ChromeGuard } from "@/components/site/ChromeGuard";

const display = Anton({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-anton",
  display: "swap",
});

const sans = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://sunnyfootwear.in"),
  title: {
    default: `${brand.name} | For Every Move`,
    template: `%s | ${brand.name}`,
  },
  description:
    "Made in India. Step into comfort & style with Sunny Footwear — flip-flops, sliders, shoes and school shoes for men, women and kids.",
  keywords: [
    "Sunny Footwear",
    "footwear",
    "shoes",
    "flip-flops",
    "sliders",
    "sandals",
    "school shoes",
    "online shoe store India",
    "slippers",
  ],
  openGraph: {
    title: `${brand.name} | For Every Move`,
    description: brand.description,
    siteName: brand.name,
    locale: "en_IN",
    type: "website",
    images: ["/campaign/hero-campaign.jpg"],
  },
  icons: {
    icon: "/brand/favicon.webp",
  },
};

export const viewport: Viewport = {
  themeColor: "#f2f1ec",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className={`${display.variable} ${sans.variable} font-sans antialiased`}>
        <Providers>
          <ChromeGuard>
            <SmoothScroll />
            <Cursor />
            <Intro />
            <Header />
            <Footer />
            <CartDrawer />
            <SearchOverlay />
            <MobileMenu />
          </ChromeGuard>
          <main id="skip-to-content">{children}</main>
        </Providers>
      </body>
    </html>
  );
}