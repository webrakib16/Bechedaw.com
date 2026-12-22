import { getMockAdminListings } from "@/services/dashboard.service";
import SellerListingsClient from "./_components/SellerListingsClient";

export default function SellerListingsPage() {
  const myListings = getMockAdminListings().filter(
    (item) => item.sellerId === "sel-techhub"
  );

  return <SellerListingsClient initialListings={myListings} />;
}
