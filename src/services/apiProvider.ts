import { API_URL } from "@/lib/api";
import { mockProvider } from "@/data/mock";
import type { MarketplaceProvider, PaginatedListings } from "./provider";
import type {
  Category,
  ListingCondition,
  ListingQuery,
  ListingStatus,
  ListingWithDetails,
  Seller,
  Testimonial,
} from "@/types";

type RawCategory = {
  _id?: string;
  id?: string;
  name: string;
  slug?: string;
  description?: string;
  image?: string;
  isActive?: boolean;
  createdAt?: string;
};

type RawSeller = {
  _id?: string;
  id?: string;
  name?: string;
  businessName?: string;
  businessDescription?: string;
  profileImage?: string;
  avatar?: string;
  location?: string;
  sellerStatus?: "pending" | "approved" | "rejected";
  createdAt?: string;
};

type RawListing = {
  _id?: string;
  id?: string;
  title: string;
  description: string;
  images?: string[];
  price: number;
  categoryId: RawCategory | string;
  condition: ListingCondition;
  location: string;
  sellerId: RawSeller | string;
  status: ListingStatus;
  isFeatured?: boolean;
  views?: number;
  createdAt?: string;
  updatedAt?: string;
};

type RawTestimonial = {
  _id?: string;
  id?: string;
  content?: string;
  comment?: string;
  rating?: number;
  user?: {
    name?: string;
    profileImage?: string;
    avatar?: string;
  };
};

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=900&q=80";

function mapCategory(raw: RawCategory): Category {
  const id = raw._id ?? raw.id ?? "unknown";
  return {
    id,
    name: raw.name,
    slug: raw.slug ?? raw.name.toLowerCase().replace(/\s+/g, "-"),
    description: raw.description ?? "",
    image: raw.image || FALLBACK_IMAGE,
    isActive: raw.isActive ?? true,
    createdAt: raw.createdAt ?? new Date().toISOString(),
  };
}

function mapSeller(raw: RawSeller | string, location: string): Seller {
  if (typeof raw === "string") {
    return {
      id: raw,
      name: "Verified Seller",
      businessName: "Bechedaw Seller",
      businessDescription: "",
      profileImage: "",
      location,
      sellerStatus: "approved",
      memberSince: new Date().toISOString(),
    };
  }
  return {
    id: raw._id ?? raw.id ?? "seller",
    name: raw.name ?? "Verified Seller",
    businessName: raw.businessName ?? raw.name ?? "Bechedaw Seller",
    businessDescription: raw.businessDescription ?? "",
    profileImage: raw.profileImage ?? raw.avatar ?? "",
    location: raw.location ?? location,
    sellerStatus: raw.sellerStatus ?? "approved",
    memberSince: raw.createdAt ?? new Date().toISOString(),
  };
}

function mapListing(raw: RawListing): ListingWithDetails {
  const category =
    typeof raw.categoryId === "string"
      ? {
          id: raw.categoryId,
          name: "General",
          slug: "general",
          description: "",
          image: FALLBACK_IMAGE,
          isActive: true,
          createdAt: new Date().toISOString(),
        }
      : mapCategory(raw.categoryId);

  return {
    id: raw._id ?? raw.id ?? "",
    title: raw.title,
    description: raw.description,
    images: raw.images && raw.images.length > 0 ? raw.images : [FALLBACK_IMAGE],
    price: raw.price,
    categoryId: category.id,
    condition: raw.condition,
    location: raw.location,
    sellerId: typeof raw.sellerId === "string" ? raw.sellerId : raw.sellerId._id ?? raw.sellerId.id ?? "",
    status: raw.status,
    isFeatured: Boolean(raw.isFeatured),
    views: raw.views ?? 0,
    createdAt: raw.createdAt ?? new Date().toISOString(),
    updatedAt: raw.updatedAt ?? new Date().toISOString(),
    category,
    seller: mapSeller(raw.sellerId, raw.location),
  };
}

async function fetchJson<T>(path: string): Promise<T | null> {
  try {
    const res = await fetch(`${API_URL}${path}`, {
      next: { revalidate: 30 },
    });
    if (!res.ok) return null;
    const json = (await res.json()) as { success?: boolean; data?: T };
    return json.success ? (json.data ?? null) : null;
  } catch {
    return null;
  }
}

/**
 * Live API provider connected to the Express + MongoDB backend.
 * Falls back to static mock data only if the backend server is unreachable
 * so the UI never crashes during local previews.
 */
export const apiProvider: MarketplaceProvider = {
  async getFeaturedListings() {
    const data = await fetchJson<RawListing[]>("/listings/featured");
    if (!data || data.length === 0) return mockProvider.getFeaturedListings();
    return data.map(mapListing);
  },

  async getAllListings() {
    const data = await fetchJson<{ items: RawListing[] }>("/listings?limit=50");
    if (!data?.items || data.items.length === 0) return mockProvider.getAllListings();
    return data.items.map(mapListing);
  },

  async searchListings(query: ListingQuery): Promise<PaginatedListings> {
    const params = new URLSearchParams();
    if (query.q?.trim()) params.set("search", query.q.trim());
    if (query.category && query.category !== "all") params.set("category", query.category);
    if (query.condition && query.condition !== "all") params.set("condition", query.condition);
    if (query.location && query.location !== "all") params.set("location", query.location);
    if (query.minPrice !== undefined) params.set("minPrice", String(query.minPrice));
    if (query.maxPrice !== undefined) params.set("maxPrice", String(query.maxPrice));
    if (query.sort) {
      const sortMap: Record<string, string> = {
        "price-asc": "price_asc",
        "price-desc": "price_desc",
        popular: "popular",
        newest: "newest",
      };
      params.set("sort", sortMap[query.sort] ?? "newest");
    }
    params.set("page", String(query.page ?? 1));
    params.set("limit", String(query.limit ?? 6));

    const data = await fetchJson<{
      items: RawListing[];
      pagination: { page: number; limit: number; total: number; totalPages: number };
    }>(`/listings?${params.toString()}`);

    if (!data?.items) return mockProvider.searchListings(query);

    return {
      items: data.items.map(mapListing),
      total: data.pagination.total,
      page: data.pagination.page,
      totalPages: Math.max(1, data.pagination.totalPages),
      limit: data.pagination.limit,
    };
  },

  async getListingById(id: string) {
    const data = await fetchJson<RawListing>(`/listings/${encodeURIComponent(id)}`);
    if (!data) return mockProvider.getListingById(id);
    return mapListing(data);
  },

  async getPopularCategories() {
    const data = await fetchJson<{ items: RawCategory[] }>("/categories?isActive=true");
    if (!data?.items || data.items.length === 0) return mockProvider.getPopularCategories();
    return data.items.map(mapCategory);
  },

  async getSellerById(id: string) {
    return mockProvider.getSellerById(id);
  },

  async getTestimonials(): Promise<Testimonial[]> {
    const data = await fetchJson<RawTestimonial[]>("/testimonials");
    if (!data || data.length === 0) return mockProvider.getTestimonials();
    return data.map((item, idx) => ({
      id: item._id ?? item.id ?? `t-${idx}`,
      authorName: item.user?.name ?? "Community Member",
      authorLocation: "Bangladesh",
      avatar: item.user?.profileImage ?? item.user?.avatar ?? FALLBACK_IMAGE,
      rating: item.rating ?? 5,
      comment: item.content ?? item.comment ?? "",
    }));
  },
};
