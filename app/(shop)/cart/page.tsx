import type { Metadata } from "next";
import { CartPageContent } from "./CartPageContent";

export const metadata: Metadata = {
  title: "კალათა",
  description: "თქვენი კალათის შიგთავსი",
};

export default function CartPage() {
  return <CartPageContent />;
}
