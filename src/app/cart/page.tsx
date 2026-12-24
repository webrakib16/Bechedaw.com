import type { Metadata } from "next";
import CartView from "./_components/CartView";

export const metadata: Metadata = {
  title: "My Cart — Bechedaw.com",
  description: "Review the pre-owned items in your Bechedaw.com cart and proceed to secure checkout.",
};

export default function CartPage() {
  return <CartView />;
}
