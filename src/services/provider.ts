import { apiProvider } from "./apiProvider";
import type {
  Category,
  ListingQuery,
  ListingWithDetails,
  Seller,
  Testimonial,
} from "@/types";

export type PaginatedListings = {
  items: ListingWithDetails[];
  total: number;
  page: number;
  totalPages: number;
  limit: number;
};

/**
 * Single data contract for the whole frontend (backed strictly by the Express API).
 */
export interface MarketplaceProvider {
  getFeaturedListings(): Promise<ListingWithDetails[]>;
  getAllListings(): Promise<ListingWithDetails[]>;
  searchListings(query: ListingQuery): Promise<PaginatedListings>;
  getListingById(id: string): Promise<ListingWithDetails | null>;
  getPopularCategories(): Promise<Category[]>;
  getSellerById(id: string): Promise<Seller | null>;
  getTestimonials(): Promise<Testimonial[]>;
}

export const marketplaceProvider: MarketplaceProvider = apiProvider;
