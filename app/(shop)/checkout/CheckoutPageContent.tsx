"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useCartStore } from "@/store/cart-store";
import { CheckoutForm } from "@/components/checkout/CheckoutForm";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";

export function CheckoutPageContent() {
  const { cart, isLoading, error, fetchCart } = useCartStore();

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  if (isLoading && !cart) {
    return <CheckoutPageSkeleton />;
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
        <h1 className="mb-8 text-3xl font-bold text-gray-900">
          შეკვეთის გაფორმება
        </h1>
        <div className="rounded-2xl border border-gray-200 bg-gray-50 p-12 text-center shadow-sm">
          <p className="text-lg text-gray-500">კალათა ცარიელია</p>
          <p className="mt-2 text-gray-400">
            შეკვეთის გაფორმებისთვის დაამატეთ პროდუქტები კალათაში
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
      <div className="mb-8 flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900">
          შეკვეთის გაფორმება
        </h1>
        <Link
          href="/cart"
          className="text-sm font-medium text-[#E93A41] hover:text-[#D12D34] transition-colors"
        >
          ← კალათაში დაბრუნება
        </Link>
      </div>

      <CheckoutForm />
    </div>
  );
}

function CheckoutPageSkeleton() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <Skeleton className="mb-8 h-9 w-64" />

      <div className="grid gap-8 lg:grid-cols-2">
        {/* Left Column */}
        <div className="space-y-8">
          <div className="rounded-2xl border border-gray-200 p-6 shadow-sm">
            <Skeleton className="mb-4 h-6 w-32" />
            <div className="grid grid-cols-2 gap-4">
              <Skeleton className="h-10" />
              <Skeleton className="h-10" />
              <Skeleton className="col-span-2 h-10" />
              <Skeleton className="col-span-2 h-10" />
              <Skeleton className="h-10" />
              <Skeleton className="h-10" />
            </div>
          </div>

          <div className="rounded-2xl border border-gray-200 p-6 shadow-sm">
            <Skeleton className="mb-4 h-6 w-40" />
            <div className="space-y-3">
              <Skeleton className="h-12" />
              <Skeleton className="h-12" />
            </div>
          </div>

          <div className="rounded-2xl border border-gray-200 p-6 shadow-sm">
            <Skeleton className="mb-4 h-6 w-36" />
            <div className="space-y-3">
              <Skeleton className="h-12" />
              <Skeleton className="h-12" />
            </div>
          </div>
        </div>

        {/* Right Column */}
        <div>
          <div className="rounded-2xl border border-gray-200 p-6 shadow-sm">
            <Skeleton className="mb-4 h-6 w-24" />
            <div className="space-y-3">
              <div className="flex gap-4">
                <Skeleton className="h-16 w-16" />
                <div className="flex-1">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="mt-2 h-4 w-1/4" />
                </div>
              </div>
              <div className="flex gap-4">
                <Skeleton className="h-16 w-16" />
                <div className="flex-1">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="mt-2 h-4 w-1/4" />
                </div>
              </div>
            </div>
            <div className="mt-6 border-t pt-4">
              <div className="space-y-2">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-2/3" />
              </div>
            </div>
            <Skeleton className="mt-6 h-12 w-full rounded-md" />
          </div>
        </div>
      </div>
    </div>
  );
}
