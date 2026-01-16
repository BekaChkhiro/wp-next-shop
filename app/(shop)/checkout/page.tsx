import type { Metadata } from "next";
import { CheckoutPageContent } from "./CheckoutPageContent";

export const metadata: Metadata = {
  title: "შეკვეთის გაფორმება",
  description: "შეასრულეთ შეკვეთის გაფორმება",
};

export default function CheckoutPage() {
  return <CheckoutPageContent />;
}
