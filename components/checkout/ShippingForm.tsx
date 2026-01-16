"use client";

import { forwardRef, useImperativeHandle } from "react";
import { useForm } from "react-hook-form";
import { cn } from "@/lib/utils/cn";
import { Input } from "@/components/ui/Input";
import type { StoreAPIAddress } from "@/types/woocommerce";

export interface ShippingFormData {
  first_name: string;
  last_name: string;
  company: string;
  address_1: string;
  address_2: string;
  city: string;
  state: string;
  postcode: string;
  country: string;
}

interface ShippingFormProps {
  defaultValues?: Partial<StoreAPIAddress>;
  onChange?: (data: ShippingFormData, isValid: boolean) => void;
  className?: string;
}

export interface ShippingFormRef {
  getValues: () => ShippingFormData;
  validate: () => Promise<boolean>;
  reset: (values?: Partial<ShippingFormData>) => void;
}

export const ShippingForm = forwardRef<ShippingFormRef, ShippingFormProps>(
  ({ defaultValues, onChange, className }, ref) => {
    const {
      register,
      getValues,
      trigger,
      reset,
      formState: { errors },
      watch,
    } = useForm<ShippingFormData>({
      defaultValues: {
        first_name: defaultValues?.first_name || "",
        last_name: defaultValues?.last_name || "",
        company: defaultValues?.company || "",
        address_1: defaultValues?.address_1 || "",
        address_2: defaultValues?.address_2 || "",
        city: defaultValues?.city || "",
        state: defaultValues?.state || "",
        postcode: defaultValues?.postcode || "",
        country: defaultValues?.country || "GE",
      },
      mode: "onBlur",
    });

    // Watch for changes
    watch((data) => {
      if (onChange) {
        const isValid =
          !!data.first_name &&
          !!data.last_name &&
          !!data.address_1 &&
          !!data.city;
        onChange(data as ShippingFormData, isValid);
      }
    });

    useImperativeHandle(ref, () => ({
      getValues,
      validate: () => trigger(),
      reset: (values) => reset(values),
    }));

    return (
      <div className={cn("space-y-4", className)}>
        <h3 className="text-lg font-semibold text-gray-900">
          მიწოდების მისამართი
        </h3>

        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            {...register("first_name", {
              required: "სახელი სავალდებულოა",
            })}
            label="სახელი *"
            error={errors.first_name?.message}
            autoComplete="shipping given-name"
          />
          <Input
            {...register("last_name", {
              required: "გვარი სავალდებულოა",
            })}
            label="გვარი *"
            error={errors.last_name?.message}
            autoComplete="shipping family-name"
          />
        </div>

        <Input
          {...register("company")}
          label="კომპანია"
          error={errors.company?.message}
          autoComplete="shipping organization"
        />

        <Input
          {...register("address_1", {
            required: "მისამართი სავალდებულოა",
          })}
          label="მისამართი *"
          placeholder="ქუჩა, სახლი"
          error={errors.address_1?.message}
          autoComplete="shipping address-line1"
        />

        <Input
          {...register("address_2")}
          label="მისამართი (დამატებითი)"
          placeholder="ბინა, სართული"
          error={errors.address_2?.message}
          autoComplete="shipping address-line2"
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            {...register("city", {
              required: "ქალაქი სავალდებულოა",
            })}
            label="ქალაქი *"
            error={errors.city?.message}
            autoComplete="shipping address-level2"
          />
          <Input
            {...register("state")}
            label="რეგიონი"
            error={errors.state?.message}
            autoComplete="shipping address-level1"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            {...register("postcode")}
            label="საფოსტო ინდექსი"
            error={errors.postcode?.message}
            autoComplete="shipping postal-code"
          />
          <Input
            {...register("country")}
            label="ქვეყანა"
            defaultValue="GE"
            error={errors.country?.message}
            autoComplete="shipping country"
            disabled
          />
        </div>
      </div>
    );
  }
);

ShippingForm.displayName = "ShippingForm";
