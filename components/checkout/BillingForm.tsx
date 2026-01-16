"use client";

import { forwardRef, useImperativeHandle } from "react";
import { useForm } from "react-hook-form";
import { cn } from "@/lib/utils/cn";
import { Input } from "@/components/ui/Input";
import type { StoreAPIAddress } from "@/types/woocommerce";

export interface BillingFormData {
  first_name: string;
  last_name: string;
  company: string;
  address_1: string;
  address_2: string;
  city: string;
  state: string;
  postcode: string;
  country: string;
  email: string;
  phone: string;
}

interface BillingFormProps {
  defaultValues?: Partial<StoreAPIAddress>;
  onChange?: (data: BillingFormData, isValid: boolean) => void;
  className?: string;
}

export interface BillingFormRef {
  getValues: () => BillingFormData;
  validate: () => Promise<boolean>;
  reset: (values?: Partial<BillingFormData>) => void;
}

export const BillingForm = forwardRef<BillingFormRef, BillingFormProps>(
  ({ defaultValues, onChange, className }, ref) => {
    const {
      register,
      getValues,
      trigger,
      reset,
      formState: { errors },
      watch,
    } = useForm<BillingFormData>({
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
        email: defaultValues?.email || "",
        phone: defaultValues?.phone || "",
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
          !!data.city &&
          !!data.email &&
          !!data.phone;
        onChange(data as BillingFormData, isValid);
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
          ბილინგის მისამართი
        </h3>

        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            {...register("first_name", {
              required: "სახელი სავალდებულოა",
            })}
            label="სახელი *"
            error={errors.first_name?.message}
            autoComplete="given-name"
          />
          <Input
            {...register("last_name", {
              required: "გვარი სავალდებულოა",
            })}
            label="გვარი *"
            error={errors.last_name?.message}
            autoComplete="family-name"
          />
        </div>

        <Input
          {...register("company")}
          label="კომპანია"
          error={errors.company?.message}
          autoComplete="organization"
        />

        <Input
          {...register("address_1", {
            required: "მისამართი სავალდებულოა",
          })}
          label="მისამართი *"
          placeholder="ქუჩა, სახლი"
          error={errors.address_1?.message}
          autoComplete="address-line1"
        />

        <Input
          {...register("address_2")}
          label="მისამართი (დამატებითი)"
          placeholder="ბინა, სართული"
          error={errors.address_2?.message}
          autoComplete="address-line2"
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            {...register("city", {
              required: "ქალაქი სავალდებულოა",
            })}
            label="ქალაქი *"
            error={errors.city?.message}
            autoComplete="address-level2"
          />
          <Input
            {...register("state")}
            label="რეგიონი"
            error={errors.state?.message}
            autoComplete="address-level1"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            {...register("postcode")}
            label="საფოსტო ინდექსი"
            error={errors.postcode?.message}
            autoComplete="postal-code"
          />
          <Input
            {...register("country")}
            label="ქვეყანა"
            defaultValue="GE"
            error={errors.country?.message}
            autoComplete="country"
            disabled
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            {...register("email", {
              required: "ელ. ფოსტა სავალდებულოა",
              pattern: {
                value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                message: "არასწორი ელ. ფოსტის ფორმატი",
              },
            })}
            type="email"
            label="ელ. ფოსტა *"
            error={errors.email?.message}
            autoComplete="email"
          />
          <Input
            {...register("phone", {
              required: "ტელეფონი სავალდებულოა",
            })}
            type="tel"
            label="ტელეფონი *"
            error={errors.phone?.message}
            autoComplete="tel"
          />
        </div>
      </div>
    );
  }
);

BillingForm.displayName = "BillingForm";
