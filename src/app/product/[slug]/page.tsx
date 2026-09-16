import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductView } from "@/components/product/ProductView";
import { ProductRail } from "@/components/product/ProductRail";
import { RecentlyViewedRail } from "@/components/product/RecentlyViewedRail";
import { ProductJsonLd } from "@/components/product/ProductJsonLd";
import { Container, Eyebrow } from "@/components/ui";
import { relatedProducts } from "@/lib/products";
import { getStorefrontProductBySlug, getStorefrontCatalog } from "@/lib/server/catalog";
import { brand } from "@/lib/brand";
import type { Product } from "@/lib/data.gen";

// Admin-managed products don't exist at build time, so the page must render on
// every request and resolve slugs (and slug-redirects) against the live catalog.
export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await getStorefrontProductBySlug(slug);
  if (!product) return { title: "Product not found" };
  const url = `${`https://${brand.website}`}/product/${product.slug}`;
  return {
    title: `${product.name} — ${product.type} for ${product.gender}`,
    description: product.description,
    alternates: { canonical: url },
    openGraph: {
      title: product.name,
      description: product.description,
      url,
      images: [product.image],
    },
  };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await getStorefrontProductBySlug(slug);
  if (!product) notFound();

  const catalog = await getStorefrontCatalog();
  const related = relatedProducts(product, 4, catalog);

  return (
    <>
      <ProductView product={product} />
      <ProductJsonLd product={product} />
      {related.length > 0 ? (
        <section className="border-t border-line bg-fog py-20 lg:py-28">
          <Container>
            <Eyebrow>Complete the look</Eyebrow>
            <h2 className="mt-4 font-display text-3xl font-bold uppercase leading-[0.95] tracking-[-0.02em] text-ink sm:text-4xl lg:text-5xl">
              You may also like
            </h2>
          </Container>
          <div className="mt-10">
            <ProductRail products={related as Product[]} />
          </div>
        </section>
      ) : null}
      <RecentlyViewedRail excludeId={product.id} />
    </>
  );
}