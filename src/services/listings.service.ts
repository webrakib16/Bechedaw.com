import { marketplaceProvider } from "./provider";

export function getFeaturedListings() {
  return marketplaceProvider.getFeaturedListings();
}

export function getAllListings() {
  return marketplaceProvider.getAllListings();
}

export function getListingById(id: string) {
  return marketplaceProvider.getListingById(id);
}
