"use client";

import RequireAuth from "@/components/shared/RequireAuth";
import CartContent from "./CartContent";

export default function CartView() {
  return (
    <RequireAuth returnTo="/cart">
      <CartContent />
    </RequireAuth>
  );
}
