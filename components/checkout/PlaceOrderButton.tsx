"use client";

import { cn } from "@/lib/utils/cn";
import { Button } from "@/components/ui/Button";

interface PlaceOrderButtonProps {
  onClick: () => void;
  isLoading?: boolean;
  disabled?: boolean;
  className?: string;
}

export function PlaceOrderButton({
  onClick,
  isLoading = false,
  disabled = false,
  className,
}: PlaceOrderButtonProps) {
  return (
    <Button
      variant="primary"
      size="lg"
      fullWidth
      onClick={onClick}
      isLoading={isLoading}
      disabled={disabled || isLoading}
      className={cn("mt-4", className)}
    >
      {isLoading ? "მუშავდება..." : "შეკვეთის გაფორმება"}
    </Button>
  );
}
