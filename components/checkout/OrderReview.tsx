"use client";

import Image from "next/image";
import { cn } from "@/lib/utils/cn";
import { formatPrice } from "@/lib/utils/format";
import type { StoreAPICart } from "@/types/woocommerce";

interface OrderReviewProps {
  cart: StoreAPICart;
  className?: string;
}

export function OrderReview({ cart, className }: OrderReviewProps) {
  const { items, totals, coupons } = cart;

  // Calculate prices from minor units
  const currencyUnit = Math.pow(10, totals.currency_minor_unit);
  const itemsTotal = parseInt(totals.total_items, 10) / currencyUnit;
  const shippingTotal = parseInt(totals.total_shipping, 10) / currencyUnit;
  const discountTotal = parseInt(totals.total_discount, 10) / currencyUnit;
  const total = parseInt(totals.total_price, 10) / currencyUnit;

  return (
    <div className={cn("space-y-4", className)}>
      <h3 className="text-lg font-semibold text-gray-900">თქვენი შეკვეთა</h3>

      {/* Items */}
      <div className="divide-y divide-gray-200 rounded-lg border border-gray-200">
        {items.map((item) => (
          <OrderItem key={item.key} item={item} />
        ))}
      </div>

      {/* Totals */}
      <div className="space-y-2 rounded-lg border border-gray-200 p-4">
        <div className="flex justify-between text-sm">
          <span className="text-gray-600">ჯამი</span>
          <span className="text-gray-900">{formatPrice(itemsTotal)}</span>
        </div>

        {discountTotal > 0 && (
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">ფასდაკლება</span>
            <span className="text-green-600">-{formatPrice(discountTotal)}</span>
          </div>
        )}

        {coupons.length > 0 && (
          <div className="space-y-1">
            {coupons.map((coupon) => (
              <div key={coupon.code} className="flex justify-between text-sm">
                <span className="text-gray-600">კუპონი: {coupon.code}</span>
                <span className="text-green-600">
                  -{formatPrice(parseInt(coupon.totals.total_discount, 10) / currencyUnit)}
                </span>
              </div>
            ))}
          </div>
        )}

        <div className="flex justify-between text-sm">
          <span className="text-gray-600">მიწოდება</span>
          <span className="text-gray-900">
            {shippingTotal === 0 ? "უფასო" : formatPrice(shippingTotal)}
          </span>
        </div>

        <div className="border-t border-gray-200 pt-2">
          <div className="flex justify-between">
            <span className="text-base font-semibold text-gray-900">სულ</span>
            <span className="text-base font-semibold text-gray-900">
              {formatPrice(total)}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

interface OrderItemProps {
  item: StoreAPICart["items"][0];
}

function OrderItem({ item }: OrderItemProps) {
  const image = item.images[0];
  const currencyUnit = Math.pow(10, item.totals.currency_minor_unit);
  const lineTotal = parseInt(item.totals.line_total, 10) / currencyUnit;

  return (
    <div className="flex gap-3 p-4">
      {/* Image */}
      <div className="relative h-16 w-16 flex-shrink-0 overflow-hidden rounded-md bg-gray-100">
        {image ? (
          <Image
            src={image.thumbnail || image.src}
            alt={image.alt || item.name}
            fill
            sizes="64px"
            className="object-cover"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-gray-400">
            <PlaceholderIcon className="h-6 w-6" />
          </div>
        )}
      </div>

      {/* Info */}
      <div className="flex flex-1 flex-col">
        <p className="text-sm font-medium text-gray-900 line-clamp-1">
          {item.name}
        </p>

        {/* Variation */}
        {item.variation.length > 0 && (
          <p className="text-xs text-gray-500">
            {item.variation.map((v) => `${v.attribute}: ${v.value}`).join(", ")}
          </p>
        )}

        <div className="mt-auto flex items-center justify-between">
          <span className="text-xs text-gray-500">x{item.quantity}</span>
          <span className="text-sm font-medium text-gray-900">
            {formatPrice(lineTotal)}
          </span>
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
