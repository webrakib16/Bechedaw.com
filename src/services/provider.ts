import { mockProvider } from "@/data/mock";
import type { Category, ListingWithDetails, Seller, Testimonial } from "@/types";

/**
 * Single data contract for the whole frontend.
 * Phase 2: replace `mockProvider` with an API-backed provider; nothing else changes.
 */
export interface MarketplaceProvider {
  getFeaturedListings(): Promise<ListingWithDetails[]>;
  getAllListings(): Promise<ListingWithDetails[]>;
  getListingById(id: string): Promise<ListingWithDetails | null>;
  getPopularCategories(): Promise<Category[]>;
  getSellerById(id: string): Promise<Seller | null>;
  getTestimonials(): Promise<Testimonial[]>;
}

export const marketplaceProvider: MarketplaceProvider = mockProvider;
