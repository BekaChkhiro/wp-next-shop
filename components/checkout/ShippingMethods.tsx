"use client";

import { useCallback } from "react";
import { cn } from "@/lib/utils/cn";
import { formatPrice } from "@/lib/utils/format";
import type { StoreAPIShippingPackage, StoreAPIShippingRate } from "@/types/woocommerce";

interface ShippingMethodsProps {
  packages: StoreAPIShippingPackage[];
  onSelectRate: (rateId: string, packageId: number) => void;
  isLoading?: boolean;
  className?: string;
}

export function ShippingMethods({
  packages,
  onSelectRate,
  isLoading = false,
  className,
}: ShippingMethodsProps) {
  const handleRateChange = useCallback(
    (rateId: string, packageId: number) => {
      onSelectRate(rateId, packageId);
    },
    [onSelectRate]
  );

  if (packages.length === 0) {
    return (
      <div className={cn("rounded-lg border border-gray-200 p-4", className)}>
        <h3 className="mb-2 text-lg font-semibold text-gray-900">
          მიწოდების მეთოდი
        </h3>
        <p className="text-sm text-gray-500">
          შეიყვანეთ მიწოდების მისამართი მეთოდების სანახავად
        </p>
      </div>
    );
  }

  return (
    <div className={cn("space-y-4", className)}>
      <h3 className="text-lg font-semibold text-gray-900">მიწოდების მეთოდი</h3>

      {packages.map((pkg) => (
        <ShippingPackage
          key={pkg.package_id}
          package={pkg}
          onSelectRate={handleRateChange}
          isLoading={isLoading}
        />
      ))}
    </div>
  );
}

interface ShippingPackageProps {
  package: StoreAPIShippingPackage;
  onSelectRate: (rateId: string, packageId: number) => void;
  isLoading: boolean;
}

function ShippingPackage({
  package: pkg,
  onSelectRate,
  isLoading,
}: ShippingPackageProps) {
  if (pkg.shipping_rates.length === 0) {
    return (
      <div className="rounded-lg border border-gray-200 p-4">
        <p className="text-sm text-gray-500">
          მიწოდება ამ მისამართზე მიუწვდომელია
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {pkg.shipping_rates.map((rate) => (
        <ShippingRateOption
          key={rate.rate_id}
          rate={rate}
          packageId={pkg.package_id}
          onSelect={onSelectRate}
          isLoading={isLoading}
        />
      ))}
    </div>
  );
}

interface ShippingRateOptionProps {
  rate: StoreAPIShippingRate;
  packageId: number;
  onSelect: (rateId: string, packageId: number) => void;
  isLoading: boolean;
}

function ShippingRateOption({
  rate,
  packageId,
  onSelect,
  isLoading,
}: ShippingRateOptionProps) {
  const priceValue = parseInt(rate.price, 10) / Math.pow(10, rate.currency_minor_unit);

  return (
    <label
      className={cn(
        "flex cursor-pointer items-center justify-between rounded-xl border p-4 transition-all",
        rate.selected
          ? "border-[#E93A41] bg-[#FEF2F2] ring-1 ring-[#E93A41]"
          : "border-gray-200 hover:border-gray-300 hover:shadow-sm",
        isLoading && "pointer-events-none opacity-50"
      )}
    >
      <div className="flex items-center gap-3">
        <input
          type="radio"
          name={`shipping-rate-${packageId}`}
          value={rate.rate_id}
          checked={rate.selected}
          onChange={() => onSelect(rate.rate_id, packageId)}
          disabled={isLoading}
          className="h-4 w-4 border-gray-300 text-[#E93A41] focus:ring-[#E93A41]"
        />
        <div>
          <p className="font-medium text-gray-900">{rate.name}</p>
          {rate.delivery_time && (
            <p className="text-sm text-gray-500">{rate.delivery_time}</p>
          )}
          {rate.description && (
            <p className="text-sm text-gray-500">{rate.description}</p>
          )}
        </div>
      </div>
      <span className="font-semibold text-gray-900">
        {priceValue === 0 ? "უფასო" : formatPrice(priceValue)}
      </span>
    </label>
  );
}
