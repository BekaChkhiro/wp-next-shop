"use client";

import { cn } from "@/lib/utils/cn";
import type { StoreAPIPaymentMethod } from "@/types/woocommerce";

interface PaymentMethodsProps {
  methods: StoreAPIPaymentMethod[];
  selectedMethod: string | null;
  onSelectMethod: (methodId: string) => void;
  isLoading?: boolean;
  className?: string;
}

export function PaymentMethods({
  methods,
  selectedMethod,
  onSelectMethod,
  isLoading = false,
  className,
}: PaymentMethodsProps) {
  if (methods.length === 0) {
    return (
      <div className={cn("rounded-lg border border-gray-200 p-4", className)}>
        <h3 className="mb-2 text-lg font-semibold text-gray-900">
          გადახდის მეთოდი
        </h3>
        <p className="text-sm text-gray-500">
          გადახდის მეთოდები მიუწვდომელია
        </p>
      </div>
    );
  }

  return (
    <div className={cn("space-y-4", className)}>
      <h3 className="text-lg font-semibold text-gray-900">გადახდის მეთოდი</h3>

      <div className="space-y-2">
        {methods.map((method) => (
          <PaymentMethodOption
            key={method.id}
            method={method}
            isSelected={selectedMethod === method.id}
            onSelect={() => onSelectMethod(method.id)}
            isLoading={isLoading}
          />
        ))}
      </div>
    </div>
  );
}

interface PaymentMethodOptionProps {
  method: StoreAPIPaymentMethod;
  isSelected: boolean;
  onSelect: () => void;
  isLoading: boolean;
}

function PaymentMethodOption({
  method,
  isSelected,
  onSelect,
  isLoading,
}: PaymentMethodOptionProps) {
  return (
    <label
      className={cn(
        "flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-all",
        isSelected
          ? "border-[#E93A41] bg-[#FEF2F2] ring-1 ring-[#E93A41]"
          : "border-gray-200 hover:border-gray-300 hover:shadow-sm",
        isLoading && "pointer-events-none opacity-50"
      )}
    >
      <input
        type="radio"
        name="payment-method"
        value={method.id}
        checked={isSelected}
        onChange={onSelect}
        disabled={isLoading}
        className="mt-1 h-4 w-4 border-gray-300 text-[#E93A41] focus:ring-[#E93A41]"
      />
      <div className="flex-1">
        <p className="font-medium text-gray-900">{method.title}</p>
        {method.description && (
          <p
            className="mt-1 text-sm text-gray-500"
            dangerouslySetInnerHTML={{ __html: method.description }}
          />
        )}
      </div>
      <PaymentIcon methodId={method.id} />
    </label>
  );
}

function PaymentIcon({ methodId }: { methodId: string }) {
  // Common payment method icons
  switch (methodId) {
    case "cod":
      return <CashIcon className="h-6 w-6 text-gray-400" />;
    case "bacs":
      return <BankIcon className="h-6 w-6 text-gray-400" />;
    default:
      return <CardIcon className="h-6 w-6 text-gray-400" />;
  }
}

function CardIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="currentColor"
    >
      <path d="M4.5 3.75a3 3 0 00-3 3v.75h21v-.75a3 3 0 00-3-3h-15z" />
      <path
        fillRule="evenodd"
        d="M1.5 10.5v6.75a3 3 0 003 3h15a3 3 0 003-3v-6.75h-21zm3 3.75a.75.75 0 01.75-.75h3a.75.75 0 010 1.5h-3a.75.75 0 01-.75-.75zm.75 2.25a.75.75 0 000 1.5h5.25a.75.75 0 000-1.5H5.25z"
        clipRule="evenodd"
      />
    </svg>
  );
}

function CashIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="currentColor"
    >
      <path d="M12 7.5a2.25 2.25 0 100 4.5 2.25 2.25 0 000-4.5z" />
      <path
        fillRule="evenodd"
        d="M1.5 4.875C1.5 3.839 2.34 3 3.375 3h17.25c1.035 0 1.875.84 1.875 1.875v9.75c0 1.036-.84 1.875-1.875 1.875H3.375A1.875 1.875 0 011.5 14.625v-9.75zM8.25 9.75a3.75 3.75 0 117.5 0 3.75 3.75 0 01-7.5 0zM18.75 9a.75.75 0 00-.75.75v.008c0 .414.336.75.75.75h.008a.75.75 0 00.75-.75V9.75a.75.75 0 00-.75-.75h-.008zM4.5 9.75A.75.75 0 015.25 9h.008a.75.75 0 01.75.75v.008a.75.75 0 01-.75.75H5.25a.75.75 0 01-.75-.75V9.75z"
        clipRule="evenodd"
      />
      <path d="M2.25 18a.75.75 0 000 1.5c5.4 0 10.63.722 15.6 2.075 1.19.324 2.4-.558 2.4-1.82V18.75a.75.75 0 00-.75-.75H2.25z" />
    </svg>
  );
}

function BankIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="currentColor"
    >
      <path d="M11.584 2.376a.75.75 0 01.832 0l9 6a.75.75 0 01-.832 1.248L12 3.901 3.416 9.624a.75.75 0 01-.832-1.248l9-6z" />
      <path
        fillRule="evenodd"
        d="M20.25 10.332v9.918H21a.75.75 0 010 1.5H3a.75.75 0 010-1.5h.75v-9.918a.75.75 0 01.634-.74A49.109 49.109 0 0112 9c2.59 0 5.134.202 7.616.592a.75.75 0 01.634.74zm-7.5 2.418a.75.75 0 00-1.5 0v6.75a.75.75 0 001.5 0v-6.75zm3-.75a.75.75 0 01.75.75v6.75a.75.75 0 01-1.5 0v-6.75a.75.75 0 01.75-.75zM9 12.75a.75.75 0 00-1.5 0v6.75a.75.75 0 001.5 0v-6.75z"
        clipRule="evenodd"
      />
    </svg>
  );
}
