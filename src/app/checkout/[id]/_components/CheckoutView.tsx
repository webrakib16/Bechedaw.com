"use client";

import RequireAuth from "@/components/shared/RequireAuth";
import CheckoutContent from "./CheckoutContent";

export default function CheckoutView({ id }: { id: string }) {
  return (
    <RequireAuth returnTo={`/checkout/${id}`}>
      <CheckoutContent key={id} id={id} />
    </RequireAuth>
  );
}
