"use client";

import { useCallback } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Select, type SelectOption } from "@/components/ui/Select";

const sortOptions: SelectOption[] = [
  { value: "date-desc", label: "ახალი" },
  { value: "date-asc", label: "ძველი" },
  { value: "price-asc", label: "ფასი: დაბალიდან" },
  { value: "price-desc", label: "ფასი: მაღლიდან" },
  { value: "popularity", label: "პოპულარული" },
  { value: "rating", label: "რეიტინგით" },
];

interface ProductSortProps {
  className?: string;
}

export function ProductSort({ className }: ProductSortProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const currentSort = searchParams.get("orderby") || "date-desc";

  const handleSortChange = useCallback(
    (e: React.ChangeEvent<HTMLSelectElement>) => {
      const value = e.target.value;
      const params = new URLSearchParams(searchParams.toString());

      if (value === "date-desc") {
        params.delete("orderby");
        params.delete("order");
      } else {
        params.set("orderby", value);
      }

      // Reset to page 1 when sorting changes
      params.delete("page");

      router.push(`?${params.toString()}`);
    },
    [router, searchParams]
  );

  return (
    <Select
      options={sortOptions}
      value={currentSort}
      onChange={handleSortChange}
      className={className}
      aria-label="პროდუქტების სორტირება"
    />
  );
}
