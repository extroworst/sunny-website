import { brand } from "@/lib/brand";
import type { Product } from "@/lib/data.gen";

/**
 * schema.org/Product JSON-LD — real data only. No availability, ratings or
 * review counts are invented: a live connector can add those later.
 */
export function ProductJsonLd({ product }: { product: Product }) {
  const url = `https://${brand.website}/product/${product.slug}`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    image: [product.image, ...product.images],
    sku: product.slug,
    brand: { "@type": "Brand", name: brand.name },
    category: `${product.gender} ${product.type}`,
    offers: {
      "@type": "Offer",
      url,
      priceCurrency: "INR",
      price: product.price,
      itemCondition: "https://schema.org/NewCondition",
    },
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
  );
}