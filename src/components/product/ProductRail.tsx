import { ProductCard } from "@/components/product/ProductCard";
import { ScrollRail } from "@/components/product/ScrollRail";
import { RAIL_ITEM } from "@/components/product/density";
import type { Product } from "@/lib/data.gen";

export function ProductRail({ products, sizes }: { products: Product[]; sizes?: string }) {
  return (
    <ScrollRail ariaLabel="Related products">
      {products.map((p) => (
        <div key={p.id} className={RAIL_ITEM}>
          <ProductCard
            product={p}
            sizes={sizes ?? "(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"}
          />
        </div>
      ))}
    </ScrollRail>
  );
}
