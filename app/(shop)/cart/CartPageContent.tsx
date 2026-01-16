"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useCartStore } from "@/store/cart-store";
import { CartItem } from "@/components/cart/CartItem";
import { CartSummary } from "@/components/cart/CartSummary";
import { CouponForm } from "@/components/cart/CouponForm";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";

export function CartPageContent() {
  const { cart, isLoading, error, fetchCart, clearCart } = useCartStore();

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  if (isLoading && !cart) {
    return <CartPageSkeleton />;
  }

  if (error) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12">
        <div className="text-center">
          <p className="text-red-600">{error}</p>
          <Button variant="outline" onClick={() => fetchCart()} className="mt-4">
            თავიდან ცდა
          </Button>
        </div>
      </div>
    );
  }

  const isEmpty = !cart || cart.items.length === 0;

  if (isEmpty) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12">
        <h1 className="mb-8 text-3xl font-bold text-gray-900">კალათა</h1>
        <div className="rounded-2xl border border-gray-200 bg-gray-50 p-12 text-center shadow-sm">
          <EmptyCartIcon className="mx-auto h-16 w-16 text-gray-300" />
          <p className="mt-4 text-lg text-gray-500">კალათა ცარიელია</p>
          <p className="mt-2 text-gray-400">
            დაათვალიერეთ ჩვენი პროდუქცია და შეარჩიეთ სასურველი ნივთები
          </p>
          <Link href="/products" className="mt-6 inline-block">
            <Button size="lg">პროდუქციის ნახვა</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <h1 className="mb-8 text-3xl font-bold text-gray-900">კალათა</h1>

      <div className="lg:grid lg:grid-cols-12 lg:gap-8">
        {/* Cart Items */}
        <div className="lg:col-span-8">
          <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm sm:p-6">
            <div className="mb-4 flex items-center justify-between">
              <span className="text-sm text-gray-500">
                {cart.items_count} ნივთი
              </span>
              <button
                onClick={() => clearCart()}
                className="text-sm text-red-600 hover:text-red-700"
              >
                კალათის გასუფთავება
              </button>
            </div>

            <div className="divide-y divide-gray-200">
              {cart.items.map((item) => (
                <CartItem key={item.key} item={item} />
              ))}
            </div>
          </div>

          {/* Continue Shopping */}
          <div className="mt-6">
            <Link
              href="/products"
              className="text-sm font-medium text-[#E93A41] hover:text-[#D12D34] transition-colors"
            >
              ← შოპინგის გაგრძელება
            </Link>
          </div>
        </div>

        {/* Order Summary */}
        <div className="mt-8 lg:col-span-4 lg:mt-0">
          <div className="sticky top-24 space-y-6">
            {/* Coupon Form */}
            <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm sm:p-6">
              <h2 className="mb-4 text-lg font-semibold text-gray-900">
                კუპონი
              </h2>
              <CouponForm />
            </div>

            {/* Summary */}
            <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm sm:p-6">
              <h2 className="mb-4 text-lg font-semibold text-gray-900">
                შეჯამება
              </h2>
              <CartSummary totals={cart.totals} showShipping />

              <Link href="/checkout" className="mt-6 block">
                <Button className="w-full" size="lg">
                  შეკვეთის გაფორმება
                </Button>
              </Link>

              <p className="mt-4 text-center text-xs text-gray-500">
                უსაფრთხო გადახდა
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function CartPageSkeleton() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <Skeleton className="mb-8 h-9 w-32" />

      <div className="lg:grid lg:grid-cols-12 lg:gap-8">
        <div className="lg:col-span-8">
          <div className="rounded-lg border border-gray-200 bg-white p-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex gap-4 py-4">
                <Skeleton className="h-20 w-20 rounded-md" />
                <div className="flex-1">
                  <Skeleton className="h-5 w-3/4" />
                  <Skeleton className="mt-2 h-4 w-1/4" />
                  <Skeleton className="mt-4 h-8 w-24" />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-8 lg:col-span-4 lg:mt-0">
          <div className="rounded-lg border border-gray-200 bg-white p-6">
            <Skeleton className="mb-4 h-6 w-24" />
            <div className="space-y-3">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-2/3" />
            </div>
            <Skeleton className="mt-6 h-12 w-full rounded-md" />
          </div>
        </div>
      </div>
    </div>
  );
}

function EmptyCartIcon({ className }: { className?: string }) {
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
        d="M15.75 10.5V6a3.75 3.75 0 10-7.5 0v4.5m11.356-1.993l1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 01-1.12-1.243l1.264-12A1.125 1.125 0 015.513 7.5h12.974c.576 0 1.059.435 1.119 1.007zM8.625 10.5a.375.375 0 11-.75 0 .375.375 0 01.75 0zm7.5 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z"
      />
    </svg>
  );
}
