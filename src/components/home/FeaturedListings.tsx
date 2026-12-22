import { getFeaturedListings } from "@/services/listings.service";
import FeaturedListingsClient from "./FeaturedListingsClient";

export default async function FeaturedListings() {
  const listings = await getFeaturedListings();
  return <FeaturedListingsClient listings={listings} />;
}
