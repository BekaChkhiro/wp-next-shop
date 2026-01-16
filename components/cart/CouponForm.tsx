"use client";

import { useState, useCallback } from "react";
import { cn } from "@/lib/utils/cn";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { useCartStore, selectCartCoupons, selectIsCartUpdating } from "@/store";
import { formatPrice } from "@/lib/utils/format";

interface CouponFormProps {
  className?: string;
}

export function CouponForm({ className }: CouponFormProps) {
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isApplying, setIsApplying] = useState(false);

  const applyCoupon = useCartStore((state) => state.applyCoupon);
  const removeCoupon = useCartStore((state) => state.removeCoupon);
  const coupons = useCartStore(selectCartCoupons);
  const isUpdating = useCartStore(selectIsCartUpdating);

  const handleApply = useCallback(async () => {
    if (!code.trim()) {
      setError("შეიყვანეთ კუპონის კოდი");
      return;
    }

    setIsApplying(true);
    setError(null);

    try {
      await applyCoupon(code.trim());
      setCode("");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "კუპონის გამოყენება ვერ მოხერხდა"
      );
    } finally {
      setIsApplying(false);
    }
  }, [code, applyCoupon]);

  const handleRemove = useCallback(
    async (couponCode: string) => {
      try {
        await removeCoupon(couponCode);
      } catch {
        // Error handled by store
      }
    },
    [removeCoupon]
  );

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "Enter") {
        e.preventDefault();
        handleApply();
      }
    },
    [handleApply]
  );

  return (
    <div className={cn("space-y-3", className)}>
      {/* Applied Coupons */}
      {coupons.length > 0 && (
        <div className="space-y-2">
          {coupons.map((coupon) => (
            <div
              key={coupon.code}
              className="flex items-center justify-between rounded-md bg-green-50 px-3 py-2"
            >
              <div className="flex items-center gap-2">
                <CouponIcon className="h-4 w-4 text-green-600" />
                <span className="text-sm font-medium text-green-700">
                  {coupon.code}
                </span>
                <span className="text-sm text-green-600">
                  (-{formatPrice(coupon.totals.total_discount)})
                </span>
              </div>
              <button
                type="button"
                onClick={() => handleRemove(coupon.code)}
                disabled={isUpdating}
                className="text-green-600 hover:text-green-800 disabled:opacity-50"
                aria-label={`წაშალე კუპონი ${coupon.code}`}
              >
                <CloseIcon className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Coupon Input */}
      <div className="flex gap-2">
        <Input
          type="text"
          value={code}
          onChange={(e) => {
            setCode(e.target.value);
            setError(null);
          }}
          onKeyDown={handleKeyDown}
          placeholder="კუპონის კოდი"
          error={error || undefined}
          disabled={isApplying || isUpdating}
          className="flex-1"
        />
        <Button
          variant="outline"
          onClick={handleApply}
          disabled={isApplying || isUpdating || !code.trim()}
          isLoading={isApplying}
        >
          გამოყენება
        </Button>
      </div>
    </div>
  );
}

function CouponIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 20 20"
      fill="currentColor"
    >
      <path
        fillRule="evenodd"
        d="M5.5 3A2.5 2.5 0 003 5.5v2.879a2.5 2.5 0 00.732 1.767l6.5 6.5a2.5 2.5 0 003.536 0l2.878-2.878a2.5 2.5 0 000-3.536l-6.5-6.5A2.5 2.5 0 008.38 3H5.5zM6 7a1 1 0 100-2 1 1 0 000 2z"
        clipRule="evenodd"
      />
    </svg>
  );
}

function CloseIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 20 20"
      fill="currentColor"
    >
      <path d="M6.28 5.22a.75.75 0 00-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 101.06 1.06L10 11.06l3.72 3.72a.75.75 0 101.06-1.06L11.06 10l3.72-3.72a.75.75 0 00-1.06-1.06L10 8.94 6.28 5.22z" />
    </svg>
  );
}
