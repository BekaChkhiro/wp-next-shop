import { cn } from "@/lib/utils/cn";
import { ProductCard } from "./ProductCard";
import { SkeletonCard } from "@/components/ui/Skeleton";
import type { WCProduct } from "@/types/woocommerce";

interface RelatedProductsProps {
  products: WCProduct[];
  title?: string;
  className?: string;
}

export function RelatedProducts({
  products,
  title = "მსგავსი პროდუქტები",
  className,
}: RelatedProductsProps) {
  if (products.length === 0) {
    return null;
  }

  return (
    <section className={cn("py-8", className)}>
      <h2 className="mb-6 text-xl font-semibold text-gray-900">{title}</h2>
      <div className="grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3 lg:grid-cols-4">
        {products.slice(0, 4).map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
}

interface RelatedProductsSkeletonProps {
  count?: number;
  className?: string;
}

export function RelatedProductsSkeleton({
  count = 4,
  className,
}: RelatedProductsSkeletonProps) {
  return (
    <section className={cn("py-8", className)}>
      <div className="mb-6 h-7 w-48 animate-pulse rounded bg-gray-200" />
      <div className="grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3 lg:grid-cols-4">
        {Array.from({ length: count }).map((_, i) => (
          <SkeletonCard key={i} />
        ))}
      </div>
    </section>
  );
}
