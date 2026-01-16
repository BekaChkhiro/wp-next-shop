"use client";

import Image from "next/image";
import Link from "next/link";
import { useCartStore } from "@/store/cart-store";
import { cn } from "@/lib/utils/cn";
import type { StoreAPICartItem } from "@/types/woocommerce";

interface CartItemProps {
  item: StoreAPICartItem;
  compact?: boolean;
}

export function CartItem({ item, compact = false }: CartItemProps) {
  const { updateItemQuantity, removeItem, isLoading } = useCartStore();
  const image = item.images[0];

  const price = parseInt(item.prices.price, 10) / 100;
  const lineTotal = parseInt(item.totals.line_total, 10) / 100;
  const currencySymbol = item.totals.currency_symbol;

  const handleQuantityChange = (newQuantity: number) => {
    if (newQuantity >= item.quantity_limits.minimum) {
      updateItemQuantity(item.key, newQuantity);
    }
  };

  const handleRemove = () => {
    removeItem(item.key);
  };

  return (
    <div
      className={cn(
        "flex gap-4",
        compact ? "py-3" : "py-4 border-b border-gray-200"
      )}
    >
      {/* Image */}
      <Link
        href={item.permalink}
        className={cn(
          "relative flex-shrink-0 overflow-hidden rounded-md bg-gray-100",
          compact ? "h-16 w-16" : "h-20 w-20"
        )}
      >
        {image ? (
          <Image
            src={image.thumbnail || image.src}
            alt={image.alt || item.name}
            fill
            sizes={compact ? "64px" : "80px"}
            className="object-cover"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-gray-400">
            <PlaceholderIcon className="h-8 w-8" />
          </div>
        )}
      </Link>

      {/* Details */}
      <div className="flex flex-1 flex-col">
        <div className="flex justify-between">
          <div>
            <Link
              href={item.permalink}
              className={cn(
                "font-medium text-gray-900 hover:text-gray-700 line-clamp-1",
                compact ? "text-sm" : "text-base"
              )}
            >
              {item.name}
            </Link>
            {item.variation.length > 0 && (
              <p className="mt-0.5 text-xs text-gray-500">
                {item.variation.map((v) => v.value).join(", ")}
              </p>
            )}
          </div>
          <button
            onClick={handleRemove}
            disabled={isLoading}
            className="ml-2 p-1 text-gray-400 hover:text-gray-600 disabled:opacity-50"
            aria-label="წაშლა"
          >
            <TrashIcon className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-auto flex items-end justify-between pt-2">
          {/* Quantity */}
          <div className="flex items-center rounded border border-gray-200">
            <button
              onClick={() => handleQuantityChange(item.quantity - 1)}
              disabled={
                isLoading || item.quantity <= item.quantity_limits.minimum
              }
              className="flex h-7 w-7 items-center justify-center text-gray-500 hover:bg-gray-50 disabled:opacity-50"
              aria-label="რაოდენობის შემცირება"
            >
              <MinusIcon className="h-3 w-3" />
            </button>
            <span className="flex h-7 w-8 items-center justify-center text-sm">
              {item.quantity}
            </span>
            <button
              onClick={() => handleQuantityChange(item.quantity + 1)}
              disabled={
                isLoading || item.quantity >= item.quantity_limits.maximum
              }
              className="flex h-7 w-7 items-center justify-center text-gray-500 hover:bg-gray-50 disabled:opacity-50"
              aria-label="რაოდენობის გაზრდა"
            >
              <PlusIcon className="h-3 w-3" />
            </button>
          </div>

          {/* Price */}
          <div className="text-right">
            <p className="text-sm font-medium text-gray-900">
              {currencySymbol}
              {lineTotal.toFixed(2)}
            </p>
            {item.quantity > 1 && (
              <p className="text-xs text-gray-500">
                {currencySymbol}
                {price.toFixed(2)} / ცალი
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function PlaceholderIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
      strokeWidth={1}
      stroke="currentColor"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 001.5-1.5V6a1.5 1.5 0 00-1.5-1.5H3.75A1.5 1.5 0 002.25 6v12a1.5 1.5 0 001.5 1.5zm10.5-11.25h.008v.008h-.008V8.25zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z"
      />
    </svg>
  );
}

function TrashIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 20 20"
      fill="currentColor"
    >
      <path
        fillRule="evenodd"
        d="M8.75 1A2.75 2.75 0 006 3.75v.443c-.795.077-1.584.176-2.365.298a.75.75 0 10.23 1.482l.149-.022.841 10.518A2.75 2.75 0 007.596 19h4.807a2.75 2.75 0 002.742-2.53l.841-10.519.149.023a.75.75 0 00.23-1.482A41.03 41.03 0 0014 4.193V3.75A2.75 2.75 0 0011.25 1h-2.5zM10 4c.84 0 1.673.025 2.5.075V3.75c0-.69-.56-1.25-1.25-1.25h-2.5c-.69 0-1.25.56-1.25 1.25v.325C8.327 4.025 9.16 4 10 4zM8.58 7.72a.75.75 0 00-1.5.06l.3 7.5a.75.75 0 101.5-.06l-.3-7.5zm4.34.06a.75.75 0 10-1.5-.06l-.3 7.5a.75.75 0 101.5.06l.3-7.5z"
        clipRule="evenodd"
      />
    </svg>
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
