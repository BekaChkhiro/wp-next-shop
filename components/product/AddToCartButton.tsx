"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { useCartStore } from "@/store/cart-store";
import { useUIStore } from "@/store/ui-store";
import { cn } from "@/lib/utils/cn";

interface AddToCartButtonProps {
  productId: number;
  variation?: { attribute: string; value: string }[];
  quantity?: number;
  disabled?: boolean;
  className?: string;
}

export function AddToCartButton({
  productId,
  variation,
  quantity = 1,
  disabled = false,
  className,
}: AddToCartButtonProps) {
  const [localQuantity, setLocalQuantity] = useState(quantity);
  const { addItem, isLoading } = useCartStore();
  const { openCartDrawer } = useUIStore();

  const handleAddToCart = async () => {
    try {
      await addItem(productId, localQuantity, variation);
      openCartDrawer();
    } catch (error) {
      console.error("Failed to add item to cart:", error);
    }
  };

  const decreaseQuantity = () => {
    if (localQuantity > 1) {
      setLocalQuantity((prev) => prev - 1);
    }
  };

  const increaseQuantity = () => {
    setLocalQuantity((prev) => prev + 1);
  };

  return (
    <div className={cn("flex flex-col gap-4 sm:flex-row", className)}>
      {/* Quantity Selector */}
      <div className="flex items-center rounded-md border border-gray-300">
        <button
          onClick={decreaseQuantity}
          disabled={localQuantity <= 1 || isLoading}
          className="flex h-10 w-10 items-center justify-center text-gray-600 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
          aria-label="რაოდენობის შემცირება"
        >
          <MinusIcon className="h-4 w-4" />
        </button>
        <span className="flex h-10 w-12 items-center justify-center text-sm font-medium">
          {localQuantity}
        </span>
        <button
          onClick={increaseQuantity}
          disabled={isLoading}
          className="flex h-10 w-10 items-center justify-center text-gray-600 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
          aria-label="რაოდენობის გაზრდა"
        >
          <PlusIcon className="h-4 w-4" />
        </button>
      </div>

      {/* Add to Cart Button */}
      <Button
        onClick={handleAddToCart}
        disabled={disabled || isLoading}
        isLoading={isLoading}
        size="lg"
        className="flex-1"
      >
        {disabled ? "არ არის მარაგში" : "კალათაში დამატება"}
      </Button>
    </div>
  );
}

function MinusIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 20 20"
      fill="currentColor"
    >
      <path
        fillRule="evenodd"
        d="M4 10a.75.75 0 01.75-.75h10.5a.75.75 0 010 1.5H4.75A.75.75 0 014 10z"
        clipRule="evenodd"
      />
    </svg>
  );
}

function PlusIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 20 20"
      fill="currentColor"
    >
      <path d="M10.75 4.75a.75.75 0 00-1.5 0v4.5h-4.5a.75.75 0 000 1.5h4.5v4.5a.75.75 0 001.5 0v-4.5h4.5a.75.75 0 000-1.5h-4.5v-4.5z" />
    </svg>
  );
}
