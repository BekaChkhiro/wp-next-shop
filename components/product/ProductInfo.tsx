import { cn } from "@/lib/utils/cn";
import { formatPrice } from "@/lib/utils/format";
import { Badge } from "@/components/ui/Badge";
import type { WCProduct } from "@/types/woocommerce";

interface ProductInfoProps {
  product: WCProduct;
  selectedPrice?: string;
  className?: string;
}

export function ProductInfo({
  product,
  selectedPrice,
  className,
}: ProductInfoProps) {
  const isOnSale = product.on_sale;
  const isOutOfStock = product.stock_status === "outofstock";
  const isVariable = product.type === "variable";

  const displayPrice = selectedPrice || product.price;
  const displayRegularPrice = product.regular_price;

  return (
    <div className={cn("space-y-4", className)}>
      {/* Categories */}
      {product.categories.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {product.categories.map((category) => (
            <Badge key={category.id} variant="default" size="sm">
              {category.name}
            </Badge>
          ))}
        </div>
      )}

      {/* Name */}
      <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
        {product.name}
      </h1>

      {/* Price */}
      <div className="flex items-baseline gap-3">
        {isVariable && !selectedPrice ? (
          <span className="text-xl font-semibold text-gray-900">
            {product.price ? `დან ${formatPrice(product.price)}` : "აირჩიეთ ვარიანტი"}
          </span>
        ) : (
          <>
            <span
              className={cn(
                "text-2xl font-bold",
                isOnSale ? "text-red-600" : "text-gray-900"
              )}
            >
              {formatPrice(displayPrice)}
            </span>
            {isOnSale && displayRegularPrice && (
              <span className="text-lg text-gray-500 line-through">
                {formatPrice(displayRegularPrice)}
              </span>
            )}
          </>
        )}
      </div>

      {/* Stock Status */}
      <div>
        {isOutOfStock ? (
          <Badge variant="danger">არ არის მარაგში</Badge>
        ) : product.stock_quantity && product.stock_quantity <= 5 ? (
          <Badge variant="warning">
            დარჩა მხოლოდ {product.stock_quantity} ცალი
          </Badge>
        ) : (
          <Badge variant="success">მარაგშია</Badge>
        )}
      </div>

      {/* Short Description */}
      {product.short_description && (
        <div
          className="prose prose-sm text-gray-600"
          dangerouslySetInnerHTML={{ __html: product.short_description }}
        />
      )}

      {/* SKU */}
      {product.sku && (
        <p className="text-sm text-gray-500">
          <span className="font-medium">SKU:</span> {product.sku}
        </p>
      )}
    </div>
  );
}
