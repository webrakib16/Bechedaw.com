"use client";

import RequireAuth from "@/components/shared/RequireAuth";
import WishlistContent from "./WishlistContent";

export default function WishlistView() {
  return (
    <RequireAuth returnTo="/wishlist">
      <WishlistContent />
    </RequireAuth>
  );
}
