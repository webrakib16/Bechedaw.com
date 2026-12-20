import type { MarketplaceProvider } from "@/services/provider";
import type { Listing, ListingWithDetails } from "@/types";
import { mockCategories } from "./categories";
import { mockListings } from "./listings";
import { mockSellers } from "./sellers";
import { mockTestimonials } from "./testimonials";

function withDetails(listing: Listing): ListingWithDetails {
  const category = mockCategories.find((item) => item.id === listing.categoryId);
  const seller = mockSellers.find((item) => item.id === listing.sellerId);

  if (!category || !seller) {
    throw new Error(`Mock data is incomplete for listing "${listing.id}".`);
  }

  return { ...listing, category, seller };
}

function getApprovedListings() {
  return mockListings.filter((listing) => listing.status === "approved");
}

/** Phase 1 data source: static mock data behind the same contract the backend will use. */
export const mockProvider: MarketplaceProvider = {
  async getFeaturedListings() {
    return getApprovedListings()
      .filter((listing) => listing.isFeatured)
      .map(withDetails);
  },

  async getAllListings() {
    return getApprovedListings().map(withDetails);
  },

  async getListingById(id) {
    const listing = getApprovedListings().find((item) => item.id === id);
    return listing ? withDetails(listing) : null;
  },

  async getPopularCategories() {
    return mockCategories.filter((category) => category.isActive);
  },

  async getSellerById(id) {
    return mockSellers.find((seller) => seller.id === id) ?? null;
  },

  async getTestimonials() {
    return mockTestimonials;
  },
};
