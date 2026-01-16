import { cn } from "@/lib/utils/cn";
import type { StoreAPICartTotals } from "@/types/woocommerce";

interface CartSummaryProps {
  totals: StoreAPICartTotals;
  className?: string;
  showShipping?: boolean;
}

export function CartSummary({
  totals,
  className,
  showShipping = false,
}: CartSummaryProps) {
  const currencySymbol = totals.currency_symbol;
  const minorUnit = totals.currency_minor_unit;
  const divisor = Math.pow(10, minorUnit);

  const subtotal = parseInt(totals.total_items, 10) / divisor;
  const discount = parseInt(totals.total_discount, 10) / divisor;
  const shipping = parseInt(totals.total_shipping, 10) / divisor;
  const tax = parseInt(totals.total_tax, 10) / divisor;
  const total = parseInt(totals.total_price, 10) / divisor;

  return (
    <div className={cn("space-y-2", className)}>
      <div className="flex justify-between text-sm">
        <span className="text-gray-600">ჯამი</span>
        <span className="font-medium">
          {currencySymbol}
          {subtotal.toFixed(2)}
        </span>
      </div>

      {discount > 0 && (
        <div className="flex justify-between text-sm">
          <span className="text-gray-600">ფასდაკლება</span>
          <span className="font-medium text-green-600">
            -{currencySymbol}
            {discount.toFixed(2)}
          </span>
        </div>
      )}

      {showShipping && (
        <div className="flex justify-between text-sm">
          <span className="text-gray-600">მიტანა</span>
          <span className="font-medium">
            {shipping > 0 ? (
              <>
                {currencySymbol}
                {shipping.toFixed(2)}
              </>
            ) : (
              "უფასო"
            )}
          </span>
        </div>
      )}

      {tax > 0 && (
        <div className="flex justify-between text-sm">
          <span className="text-gray-600">გადასახადი</span>
          <span className="font-medium">
            {currencySymbol}
            {tax.toFixed(2)}
          </span>
        </div>
      )}

      <div className="border-t pt-2">
        <div className="flex justify-between">
          <span className="text-base font-semibold">სულ</span>
          <span className="text-base font-bold">
            {currencySymbol}
            {total.toFixed(2)}
          </span>
        </div>
      </div>
    </div>
  );
}
