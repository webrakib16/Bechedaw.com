import type { Metadata } from "next";
import WishlistView from "./_components/WishlistView";

export const metadata: Metadata = {
  title: "My Wishlist — Bechedaw.com",
  description: "View and manage the pre-owned items you have saved on Bechedaw.com.",
};

export default function WishlistPage() {
  return <WishlistView />;
}
