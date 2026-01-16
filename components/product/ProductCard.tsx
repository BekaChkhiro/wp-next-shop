"use client";

import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils/cn";
import { formatPrice } from "@/lib/utils/format";
import { Badge } from "@/components/ui/Badge";
import type { WCProduct } from "@/types/woocommerce";

interface ProductCardProps {
  product: WCProduct;
  className?: string;
}

export function ProductCard({ product, className }: ProductCardProps) {
  const mainImage = product.images[0];
  const isOnSale = product.on_sale;
  const isOutOfStock = product.stock_status === "outofstock";

  return (
    <article
      className={cn(
        "group relative flex flex-col rounded-2xl bg-white p-3 transition-all duration-300",
        "shadow-sm hover:shadow-lg hover:-translate-y-1",
        className
      )}
    >
      {/* Image */}
      <Link
        href={`/products/${product.id}`}
        className="relative aspect-[4/5] overflow-hidden rounded-xl bg-gray-50"
      >
        {mainImage ? (
          <Image
            src={mainImage.src}
            alt={mainImage.alt || product.name}
            fill
            sizes="(min-width: 1024px) 25vw, (min-width: 768px) 33vw, 50vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-gray-300">
            <PlaceholderIcon className="h-12 w-12" />
          </div>
        )}

        {/* Hover overlay with quick view */}
        <div className="absolute inset-0 flex items-end justify-center bg-gradient-to-t from-black/30 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100">
          <span className="mb-4 rounded-full bg-white/95 backdrop-blur-sm px-5 py-2.5 text-sm font-medium text-gray-900 shadow-lg transition-transform hover:scale-105">
            ნახვა
          </span>
        </div>

        {/* Badges */}
        <div className="absolute left-3 top-3 flex flex-col gap-1.5">
          {isOnSale && (
            <Badge variant="danger" className="shadow-sm">
              ფასდაკლება
            </Badge>
          )}
          {isOutOfStock && (
            <Badge variant="default" className="shadow-sm">
              არ არის მარაგში
            </Badge>
          )}
        </div>

        {/* Wishlist button */}
        <button
          className="absolute right-3 top-3 rounded-full bg-white/90 p-2 opacity-0 shadow-sm backdrop-blur-sm transition-all duration-200 group-hover:opacity-100 hover:bg-white hover:scale-110"
          aria-label="სურვილების სიაში დამატება"
          onClick={(e) => {
            e.preventDefault();
            // TODO: Add to wishlist functionality
          }}
        >
          <HeartIcon className="h-5 w-5 text-gray-600" />
        </button>
      </Link>

      {/* Info */}
      <div className="mt-4 flex flex-1 flex-col px-1">
        <Link
          href={`/products/${product.id}`}
          className="text-sm font-medium text-gray-900 hover:text-[#E93A41] transition-colors line-clamp-2 leading-snug"
        >
          {product.name}
        </Link>

        {/* Price */}
        <div className="mt-2 flex items-baseline gap-2">
          <span
            className={cn(
              "text-base font-semibold tracking-tight",
              isOnSale ? "text-[#E93A41]" : "text-gray-900"
            )}
          >
            {formatPrice(product.price)}
          </span>
          {isOnSale && product.regular_price && (
            <span className="text-sm text-gray-400 line-through">
              {formatPrice(product.regular_price)}
            </span>
          )}
        </div>
      </div>
    </article>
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

function HeartIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
      strokeWidth={1.5}
      stroke="currentColor"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z"
      />
    </svg>
  );
}
