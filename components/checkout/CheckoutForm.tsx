"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils/cn";
import { BillingForm, type BillingFormRef, type BillingFormData } from "./BillingForm";
import { ShippingForm, type ShippingFormRef, type ShippingFormData } from "./ShippingForm";
import { ShippingMethods } from "./ShippingMethods";
import { PaymentMethods } from "./PaymentMethods";
import { OrderReview } from "./OrderReview";
import { PlaceOrderButton } from "./PlaceOrderButton";
import { useCartStore, selectCart, selectIsCartUpdating } from "@/store";
import * as storeApi from "@/lib/woocommerce/store-api";
import type { StoreAPIPaymentMethod, StoreAPICheckoutOrderData } from "@/types/woocommerce";

interface CheckoutFormProps {
  className?: string;
}

export function CheckoutForm({ className }: CheckoutFormProps) {
  const router = useRouter();
  const cart = useCartStore(selectCart);
  const isCartUpdating = useCartStore(selectIsCartUpdating);
  const fetchCart = useCartStore((state) => state.fetchCart);

  const billingFormRef = useRef<BillingFormRef>(null);
  const shippingFormRef = useRef<ShippingFormRef>(null);

  const [shipToDifferentAddress, setShipToDifferentAddress] = useState(false);
  const [paymentMethods, setPaymentMethods] = useState<StoreAPIPaymentMethod[]>([]);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<string | null>(null);
  const [customerNote, setCustomerNote] = useState("");
  const [isLoadingPayments, setIsLoadingPayments] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch payment methods on mount
  useEffect(() => {
    const loadPaymentMethods = async () => {
      try {
        const methods = await storeApi.getPaymentMethods();
        setPaymentMethods(methods);
        if (methods.length > 0) {
          setSelectedPaymentMethod(methods[0].id);
        }
      } catch {
        setError("გადახდის მეთოდების ჩატვირთვა ვერ მოხერხდა");
      } finally {
        setIsLoadingPayments(false);
      }
    };

    loadPaymentMethods();
  }, []);

  // Handle shipping rate selection
  const handleSelectShippingRate = useCallback(
    async (rateId: string, packageId: number) => {
      try {
        await storeApi.selectShippingRate(rateId, packageId);
        await fetchCart();
      } catch {
        setError("მიწოდების მეთოდის არჩევა ვერ მოხერხდა");
      }
    },
    [fetchCart]
  );

  // Handle billing address change
  const handleBillingChange = useCallback(
    async (data: BillingFormData) => {
      try {
        await storeApi.updateBillingAddress(data);
        // If not shipping to different address, update shipping too
        if (!shipToDifferentAddress) {
          await storeApi.updateShippingAddress({
            first_name: data.first_name,
            last_name: data.last_name,
            company: data.company,
            address_1: data.address_1,
            address_2: data.address_2,
            city: data.city,
            state: data.state,
            postcode: data.postcode,
            country: data.country,
          });
        }
        await fetchCart();
      } catch {
        // Silent fail - will validate on submit
      }
    },
    [shipToDifferentAddress, fetchCart]
  );

  // Handle shipping address change
  const handleShippingChange = useCallback(
    async (data: ShippingFormData) => {
      if (!shipToDifferentAddress) return;
      try {
        await storeApi.updateShippingAddress(data);
        await fetchCart();
      } catch {
        // Silent fail - will validate on submit
      }
    },
    [shipToDifferentAddress, fetchCart]
  );

  // Place order
  const handlePlaceOrder = useCallback(async () => {
    setError(null);

    // Validate billing form
    const billingValid = await billingFormRef.current?.validate();
    if (!billingValid) {
      setError("გთხოვთ შეავსოთ ბილინგის ყველა სავალდებულო ველი");
      return;
    }

    // Validate shipping form if shipping to different address
    if (shipToDifferentAddress) {
      const shippingValid = await shippingFormRef.current?.validate();
      if (!shippingValid) {
        setError("გთხოვთ შეავსოთ მიწოდების ყველა სავალდებულო ველი");
        return;
      }
    }

    // Validate payment method
    if (!selectedPaymentMethod) {
      setError("გთხოვთ აირჩიოთ გადახდის მეთოდი");
      return;
    }

    const billingData = billingFormRef.current?.getValues();
    const shippingData = shipToDifferentAddress
      ? shippingFormRef.current?.getValues()
      : billingData;

    if (!billingData || !shippingData) {
      setError("ფორმის მონაცემები ვერ მოიძებნა");
      return;
    }

    setIsSubmitting(true);

    try {
      const orderData: StoreAPICheckoutOrderData = {
        billing_address: {
          first_name: billingData.first_name,
          last_name: billingData.last_name,
          company: billingData.company,
          address_1: billingData.address_1,
          address_2: billingData.address_2,
          city: billingData.city,
          state: billingData.state,
          postcode: billingData.postcode,
          country: billingData.country,
          email: billingData.email,
          phone: billingData.phone,
        },
        shipping_address: {
          first_name: shippingData.first_name,
          last_name: shippingData.last_name,
          company: shippingData.company,
          address_1: shippingData.address_1,
          address_2: shippingData.address_2,
          city: shippingData.city,
          state: shippingData.state,
          postcode: shippingData.postcode,
          country: shippingData.country,
        },
        payment_method: selectedPaymentMethod,
        customer_note: customerNote || undefined,
      };

      const order = await storeApi.placeOrder(orderData);

      // Redirect to order received page
      // For external payment gateways (PayPal, Stripe, etc.), use their redirect URL
      // For local methods (COD, BACS), redirect to our order-received page
      const redirectUrl = order.payment_result?.redirect_url;
      const isExternalPayment = redirectUrl &&
        !redirectUrl.includes('localhost:10028') &&
        !redirectUrl.includes(window.location.host);

      if (isExternalPayment) {
        // External payment gateway (PayPal, Stripe, etc.)
        window.location.href = redirectUrl;
      } else {
        // Local payment or no redirect - go to our order confirmation page
        router.push(`/order-received/${order.id}`);
      }
    } catch (err) {
      const message =
        err instanceof storeApi.WooCommerceError
          ? err.message
          : "შეკვეთის გაფორმება ვერ მოხერხდა";
      setError(message);
    } finally {
      setIsSubmitting(false);
    }
  }, [shipToDifferentAddress, selectedPaymentMethod, customerNote, router]);

  if (!cart || cart.items.length === 0) {
    return (
      <div className="py-12 text-center">
        <p className="text-gray-500">კალათა ცარიელია</p>
      </div>
    );
  }

  return (
    <div className={cn("grid gap-8 lg:grid-cols-2", className)}>
      {/* Left Column - Forms */}
      <div className="space-y-8">
        {/* Billing Form */}
        <BillingForm
          ref={billingFormRef}
          defaultValues={cart.billing_address}
          onChange={handleBillingChange}
        />

        {/* Ship to different address */}
        <label className="flex cursor-pointer items-center gap-2">
          <input
            type="checkbox"
            checked={shipToDifferentAddress}
            onChange={(e) => setShipToDifferentAddress(e.target.checked)}
            className="h-4 w-4 rounded border-gray-300 text-[#E93A41] focus:ring-[#E93A41]"
          />
          <span className="text-sm text-gray-700">
            მიწოდება სხვა მისამართზე
          </span>
        </label>

        {/* Shipping Form */}
        {shipToDifferentAddress && (
          <ShippingForm
            ref={shippingFormRef}
            defaultValues={cart.shipping_address}
            onChange={handleShippingChange}
          />
        )}

        {/* Shipping Methods */}
        {cart.needs_shipping && (
          <ShippingMethods
            packages={cart.shipping_rates}
            onSelectRate={handleSelectShippingRate}
            isLoading={isCartUpdating}
          />
        )}

        {/* Payment Methods */}
        <PaymentMethods
          methods={paymentMethods}
          selectedMethod={selectedPaymentMethod}
          onSelectMethod={setSelectedPaymentMethod}
          isLoading={isLoadingPayments}
        />

        {/* Customer Note */}
        <div>
          <label
            htmlFor="customer-note"
            className="mb-1.5 block text-sm font-medium text-gray-700"
          >
            შეკვეთის შენიშვნა (არასავალდებულო)
          </label>
          <textarea
            id="customer-note"
            value={customerNote}
            onChange={(e) => setCustomerNote(e.target.value)}
            rows={3}
            className="block w-full rounded-xl border border-gray-200 px-4 py-3 text-sm placeholder:text-gray-400 focus:border-[#E93A41] focus:outline-none focus:ring-2 focus:ring-[#E93A41]/20 transition-all"
            placeholder="დამატებითი ინფორმაცია შეკვეთასთან დაკავშირებით..."
          />
        </div>
      </div>

      {/* Right Column - Order Review */}
      <div className="lg:sticky lg:top-4 lg:self-start">
        <div className="rounded-2xl border border-gray-200 p-6 shadow-sm">
          <OrderReview cart={cart} />

          {/* Error */}
          {error && (
            <div className="mt-4 rounded-md bg-red-50 p-3 text-sm text-red-600">
              {error}
            </div>
          )}

          {/* Place Order Button */}
          <PlaceOrderButton
            onClick={handlePlaceOrder}
            isLoading={isSubmitting}
            disabled={isCartUpdating || isLoadingPayments}
          />

          <p className="mt-4 text-center text-xs text-gray-500">
            შეკვეთის გაფორმებით თქვენ ეთანხმებით მომსახურების პირობებს
          </p>
        </div>
      </div>
    </div>
  );
}
