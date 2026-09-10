import { ProductCard } from "@/components/product/ProductCard";
import { ScrollRail } from "@/components/product/ScrollRail";
import type { Product } from "@/lib/data.gen";

export function ProductRail({ products, sizes }: { products: Product[]; sizes?: string }) {
  return (
    <ScrollRail ariaLabel="Related products">
      {products.map((p) => (
        <div key={p.id} className="w-[70vw] shrink-0 snap-start sm:w-[38vw] lg:w-[23vw]">
          <ProductCard product={p} sizes={sizes ?? "20vw"} />
        </div>
      ))}
    </ScrollRail>
  );
}