"use client";

import { useState, useMemo } from "react";
import { VariationSelector, findMatchingVariation } from "@/components/product/VariationSelector";
import { AddToCartButton } from "@/components/product/AddToCartButton";
import { formatPrice } from "@/lib/utils/format";
import type { WCProduct, WCProductVariation } from "@/types/woocommerce";

interface ProductActionsProps {
  product: WCProduct;
  variations: WCProductVariation[];
}

export function ProductActions({ product, variations }: ProductActionsProps) {
  const [selectedAttributes, setSelectedAttributes] = useState<
    Record<string, string>
  >({});

  const isVariable = product.type === "variable";
  const isOutOfStock = product.stock_status === "outofstock";

  const selectedVariation = useMemo(() => {
    if (!isVariable || variations.length === 0) return null;
    return findMatchingVariation(variations, selectedAttributes);
  }, [isVariable, variations, selectedAttributes]);

  const handleAttributeChange = (attributeName: string, value: string) => {
    setSelectedAttributes((prev) => ({
      ...prev,
      [attributeName]: value,
    }));
  };

  const variationAttributes = useMemo(() => {
    if (!selectedVariation) return undefined;
    return selectedVariation.attributes.map((attr) => ({
      attribute: `pa_${attr.name.toLowerCase()}`,
      value: attr.option,
    }));
  }, [selectedVariation]);

  const canAddToCart = isVariable
    ? selectedVariation !== null && selectedVariation.stock_status !== "outofstock"
    : !isOutOfStock;

  const productId = isVariable && selectedVariation ? selectedVariation.id : product.id;

  return (
    <div className="space-y-6">
      {/* Variation Selector */}
      {isVariable && variations.length > 0 && (
        <VariationSelector
          attributes={product.attributes}
          variations={variations}
          selectedAttributes={selectedAttributes}
          onAttributeChange={handleAttributeChange}
        />
      )}

      {/* Selected Variation Price */}
      {isVariable && selectedVariation && (
        <div className="flex items-baseline gap-3 pt-2">
          <span className="text-2xl font-bold text-gray-900">
            {formatPrice(selectedVariation.price)}
          </span>
          {selectedVariation.on_sale && selectedVariation.regular_price && (
            <span className="text-lg text-gray-500 line-through">
              {formatPrice(selectedVariation.regular_price)}
            </span>
          )}
        </div>
      )}

      {/* Add to Cart */}
      <AddToCartButton
        productId={productId}
        variation={variationAttributes}
        disabled={!canAddToCart}
      />
    </div>
  );
}
