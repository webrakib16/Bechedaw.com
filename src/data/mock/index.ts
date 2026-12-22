import type { MarketplaceProvider } from "@/services/provider";
import type { Listing, ListingQuery, ListingWithDetails } from "@/types";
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

  async searchListings(query: ListingQuery) {
    let items = getApprovedListings().map(withDetails);

    // Search by title or description
    if (query.q?.trim()) {
      const q = query.q.trim().toLowerCase();
      items = items.filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q)
      );
    }

    // Filter by category slug
    if (query.category && query.category !== "all") {
      items = items.filter((item) => item.category.slug === query.category);
    }

    // Filter by condition
    if (query.condition && query.condition !== "all") {
      items = items.filter((item) => item.condition === query.condition);
    }

    // Filter by location
    if (query.location && query.location !== "all") {
      const loc = query.location.toLowerCase();
      items = items.filter((item) => item.location.toLowerCase().includes(loc));
    }

    // Filter by price range
    if (typeof query.minPrice === "number" && !Number.isNaN(query.minPrice)) {
      items = items.filter((item) => item.price >= query.minPrice!);
    }
    if (typeof query.maxPrice === "number" && !Number.isNaN(query.maxPrice)) {
      items = items.filter((item) => item.price <= query.maxPrice!);
    }

    // Sort
    const sort = query.sort ?? "newest";
    if (sort === "price-asc") {
      items.sort((a, b) => a.price - b.price);
    } else if (sort === "price-desc") {
      items.sort((a, b) => b.price - a.price);
    } else if (sort === "popular") {
      items.sort((a, b) => b.views - a.views);
    } else {
      items.sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
    }

    // Paginate (default 6 per page so 8 mock listings span 2 pages)
    const limit = query.limit ?? 6;
    const total = items.length;
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const page = Math.min(Math.max(1, query.page ?? 1), totalPages);
    const start = (page - 1) * limit;

    return {
      items: items.slice(start, start + limit),
      total,
      page,
      totalPages,
      limit,
    };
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
