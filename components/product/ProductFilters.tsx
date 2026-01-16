"use client";

import { useCallback, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { cn } from "@/lib/utils/cn";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import type { WCProductCategory } from "@/types/woocommerce";

interface ProductFiltersProps {
  categories?: WCProductCategory[];
  className?: string;
}

export function ProductFilters({ categories, className }: ProductFiltersProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [minPrice, setMinPrice] = useState(searchParams.get("min_price") || "");
  const [maxPrice, setMaxPrice] = useState(searchParams.get("max_price") || "");

  const currentCategory = searchParams.get("category") || "";
  const currentStockStatus = searchParams.get("stock_status") || "";
  const currentOnSale = searchParams.get("on_sale") === "true";

  const updateFilters = useCallback(
    (updates: Record<string, string | null>) => {
      const params = new URLSearchParams(searchParams.toString());

      Object.entries(updates).forEach(([key, value]) => {
        if (value === null || value === "") {
          params.delete(key);
        } else {
          params.set(key, value);
        }
      });

      // Reset to page 1 when filters change
      params.delete("page");

      router.push(`?${params.toString()}`);
    },
    [router, searchParams]
  );

  const handleCategoryChange = useCallback(
    (categorySlug: string) => {
      updateFilters({
        category: categorySlug === currentCategory ? null : categorySlug,
      });
    },
    [currentCategory, updateFilters]
  );

  const handlePriceFilter = useCallback(() => {
    updateFilters({
      min_price: minPrice || null,
      max_price: maxPrice || null,
    });
  }, [minPrice, maxPrice, updateFilters]);

  const handleStockStatusChange = useCallback(
    (status: string) => {
      updateFilters({
        stock_status: status === currentStockStatus ? null : status,
      });
    },
    [currentStockStatus, updateFilters]
  );

  const handleOnSaleToggle = useCallback(() => {
    updateFilters({
      on_sale: currentOnSale ? null : "true",
    });
  }, [currentOnSale, updateFilters]);

  const clearAllFilters = useCallback(() => {
    setMinPrice("");
    setMaxPrice("");
    router.push("?");
  }, [router]);

  const hasActiveFilters =
    currentCategory ||
    currentStockStatus ||
    currentOnSale ||
    minPrice ||
    maxPrice;

  return (
    <aside className={cn("space-y-6", className)}>
      {/* Clear Filters */}
      {hasActiveFilters && (
        <div>
          <Button
            variant="ghost"
            size="sm"
            onClick={clearAllFilters}
            className="text-red-600 hover:text-red-700 hover:bg-red-50"
          >
            ფილტრების გასუფთავება
          </Button>
        </div>
      )}

      {/* Categories */}
      {categories && categories.length > 0 && (
        <FilterSection title="კატეგორიები">
          <div className="space-y-2">
            {categories.map((category) => (
              <label
                key={category.id}
                className="flex cursor-pointer items-center gap-2"
              >
                <input
                  type="checkbox"
                  checked={currentCategory === category.slug}
                  onChange={() => handleCategoryChange(category.slug)}
                  className="h-4 w-4 rounded border-gray-300 text-[#E93A41] focus:ring-[#E93A41]"
                />
                <span className="text-sm text-gray-700">
                  {category.name}
                  {category.count > 0 && (
                    <span className="ml-1 text-gray-400">({category.count})</span>
                  )}
                </span>
              </label>
            ))}
          </div>
        </FilterSection>
      )}

      {/* Price Range */}
      <FilterSection title="ფასი">
        <div className="flex items-center gap-2">
          <Input
            type="number"
            placeholder="დან"
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
            className="w-full"
            min="0"
          />
          <span className="text-gray-400">-</span>
          <Input
            type="number"
            placeholder="მდე"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            className="w-full"
            min="0"
          />
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={handlePriceFilter}
          className="mt-2 w-full"
        >
          გაფილტვრა
        </Button>
      </FilterSection>

      {/* Stock Status */}
      <FilterSection title="მარაგი">
        <div className="space-y-2">
          <label className="flex cursor-pointer items-center gap-2">
            <input
              type="checkbox"
              checked={currentStockStatus === "instock"}
              onChange={() => handleStockStatusChange("instock")}
              className="h-4 w-4 rounded border-gray-300 text-[#E93A41] focus:ring-[#E93A41]"
            />
            <span className="text-sm text-gray-700">მარაგშია</span>
          </label>
          <label className="flex cursor-pointer items-center gap-2">
            <input
              type="checkbox"
              checked={currentStockStatus === "outofstock"}
              onChange={() => handleStockStatusChange("outofstock")}
              className="h-4 w-4 rounded border-gray-300 text-[#E93A41] focus:ring-[#E93A41]"
            />
            <span className="text-sm text-gray-700">არ არის მარაგში</span>
          </label>
        </div>
      </FilterSection>

      {/* On Sale */}
      <FilterSection title="სხვა">
        <label className="flex cursor-pointer items-center gap-2">
          <input
            type="checkbox"
            checked={currentOnSale}
            onChange={handleOnSaleToggle}
            className="h-4 w-4 rounded border-gray-300 text-[#E93A41] focus:ring-[#E93A41]"
          />
          <span className="text-sm text-gray-700">მხოლოდ ფასდაკლებული</span>
        </label>
      </FilterSection>
    </aside>
  );
}

interface FilterSectionProps {
  title: string;
  children: React.ReactNode;
}

function FilterSection({ title, children }: FilterSectionProps) {
  return (
    <div>
      <h3 className="mb-3 text-sm font-semibold text-gray-900">{title}</h3>
      {children}
    </div>
  );
}
