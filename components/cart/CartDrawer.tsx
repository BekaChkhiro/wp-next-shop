"use client";

import Link from "next/link";
import { useEffect } from "react";
import { Drawer } from "@/components/ui/Drawer";
import { Button } from "@/components/ui/Button";
import { CartItem } from "./CartItem";
import { CartSummary } from "./CartSummary";
import { useCartStore } from "@/store/cart-store";
import { useUIStore } from "@/store/ui-store";

export function CartDrawer() {
  const { isCartDrawerOpen, closeCartDrawer } = useUIStore();
  const { cart, isLoading, error, fetchCart } = useCartStore();

  useEffect(() => {
    if (isCartDrawerOpen && !cart) {
      fetchCart();
    }
  }, [isCartDrawerOpen, cart, fetchCart]);

  const isEmpty = !cart || cart.items.length === 0;

  return (
    <Drawer
      isOpen={isCartDrawerOpen}
      onClose={closeCartDrawer}
      title="კალათა"
      position="right"
      size="md"
    >
      <div className="flex h-full flex-col">
        {isLoading && !cart ? (
          <div className="flex flex-1 items-center justify-center">
            <LoadingSpinner />
          </div>
        ) : error ? (
          <div className="flex flex-1 flex-col items-center justify-center px-4 text-center">
            <p className="text-red-600">{error}</p>
            <Button
              variant="outline"
              size="sm"
              onClick={() => fetchCart()}
              className="mt-4"
            >
              თავიდან ცდა
            </Button>
          </div>
        ) : isEmpty ? (
          <div className="flex flex-1 flex-col items-center justify-center px-4 text-center">
            <EmptyCartIcon className="h-16 w-16 text-gray-300" />
            <p className="mt-4 text-gray-500">კალათა ცარიელია</p>
            <Link
              href="/products"
              onClick={closeCartDrawer}
              className="mt-6 inline-flex items-center justify-center rounded-xl bg-[#E93A41] px-5 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-[#D12D34] hover:shadow-md transition-all"
            >
              პროდუქციის ნახვა
            </Link>
          </div>
        ) : (
          <>
            {/* Items */}
            <div className="flex-1 overflow-y-auto">
              <div className="divide-y divide-gray-200">
                {cart.items.map((item) => (
                  <CartItem key={item.key} item={item} compact />
                ))}
              </div>
            </div>

            {/* Footer */}
            <div className="border-t bg-white pt-4">
              <CartSummary totals={cart.totals} />

              <div className="mt-4 space-y-2">
                <Link
                  href="/checkout"
                  onClick={closeCartDrawer}
                  className="flex w-full items-center justify-center rounded-xl bg-[#E93A41] px-5 py-3 text-sm font-medium text-white shadow-sm hover:bg-[#D12D34] hover:shadow-md transition-all"
                >
                  შეკვეთის გაფორმება
                </Link>
                <Link
                  href="/cart"
                  onClick={closeCartDrawer}
                  className="flex w-full items-center justify-center rounded-xl border border-gray-200 bg-white px-5 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50 hover:border-gray-300 transition-all"
                >
                  კალათის ნახვა
                </Link>
              </div>
            </div>
          </>
        )}
      </div>
    </Drawer>
  );
}

function LoadingSpinner() {
  return (
    <svg
      className="h-8 w-8 animate-spin text-[#E93A41]"
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
    >
      <circle
        className="opacity-25"
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="4"
      />
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
      />
    </svg>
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
