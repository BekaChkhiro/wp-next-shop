"use client";

import { cn } from "@/lib/utils/cn";
import type { WCAttribute, WCProductVariation } from "@/types/woocommerce";

interface VariationSelectorProps {
  attributes: WCAttribute[];
  variations: WCProductVariation[];
  selectedAttributes: Record<string, string>;
  onAttributeChange: (attributeName: string, value: string) => void;
  className?: string;
}

export function VariationSelector({
  attributes,
  variations,
  selectedAttributes,
  onAttributeChange,
  className,
}: VariationSelectorProps) {
  const variationAttributes = attributes.filter((attr) => attr.variation);

  if (variationAttributes.length === 0) {
    return null;
  }

  const isOptionAvailable = (
    attributeSlug: string,
    option: string
  ): boolean => {
    return variations.some((variation) => {
      const matchesOption = variation.attributes.some(
        (attr) =>
          attr.name.toLowerCase() === attributeSlug.toLowerCase() &&
          (attr.option === option || attr.option === "")
      );

      if (!matchesOption) return false;

      const otherSelected = Object.entries(selectedAttributes).filter(
        ([key]) => key !== attributeSlug
      );

      return otherSelected.every(([key, value]) =>
        variation.attributes.some(
          (attr) =>
            attr.name.toLowerCase() === key.toLowerCase() &&
            (attr.option === value || attr.option === "")
        )
      );
    });
  };

  return (
    <div className={cn("space-y-4", className)}>
      {variationAttributes.map((attribute) => (
        <div key={attribute.id}>
          <label className="mb-2 block text-sm font-medium text-gray-700">
            {attribute.name}
          </label>
          <div className="flex flex-wrap gap-2">
            {attribute.options.map((option) => {
              const isSelected =
                selectedAttributes[attribute.slug] === option;
              const isAvailable = isOptionAvailable(attribute.slug, option);

              return (
                <button
                  key={option}
                  onClick={() => onAttributeChange(attribute.slug, option)}
                  disabled={!isAvailable}
                  className={cn(
                    "min-w-[3rem] rounded-xl border px-4 py-2.5 text-sm font-medium transition-all",
                    isSelected
                      ? "border-[#E93A41] bg-[#FEF2F2] text-[#E93A41] ring-1 ring-[#E93A41]"
                      : isAvailable
                      ? "border-gray-200 bg-white text-gray-700 hover:border-gray-300 hover:shadow-sm"
                      : "cursor-not-allowed border-gray-200 bg-gray-100 text-gray-400 line-through"
                  )}
                >
                  {option}
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

export function findMatchingVariation(
  variations: WCProductVariation[],
  selectedAttributes: Record<string, string>
): WCProductVariation | null {
  const selectedEntries = Object.entries(selectedAttributes);

  if (selectedEntries.length === 0) return null;

  return (
    variations.find((variation) =>
      selectedEntries.every(([key, value]) =>
        variation.attributes.some(
          (attr) =>
            attr.name.toLowerCase() === key.toLowerCase() &&
            (attr.option === value || attr.option === "")
        )
      )
    ) || null
  );
}
