import { API_URL, ApiError, apiFetch } from "@/lib/api";
import type { MarketplaceProvider, PaginatedListings } from "./provider";
import type {
  Category,
  ListingCondition,
  ListingConditionGrade,
  ListingDelivery,
  ListingInsights,
  ListingQuery,
  ListingReviewItem,
  ListingReviewSummary,
  ListingStatus,
  ListingWithDetails,
  PriceComparison,
  ReviewEligibility,
  SellerFeedback,
  SellerFeedbackReview,
  SellerStats,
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
  address?: string;
  isSellerApproved?: boolean;
  sellerStatus?: "none" | "pending" | "approved" | "rejected";
  sellerApplicationStatus?: "none" | "pending" | "approved" | "rejected";
  createdAt?: string;
};

export type RawListing = {
  _id?: string;
  id?: string;
  title: string;
  description: string;
  images?: string[];
  videoUrl?: string;
  price: number;
  originalPrice?: number;
  isNegotiable?: boolean;
  warranty?: string;
  categoryId: RawCategory | string;
  condition: ListingCondition;
  conditionGrade?: ListingConditionGrade;
  specifications?: Record<string, string>;
  delivery?: ListingDelivery;
  location: string;
  sellerId: RawSeller | string;
  sellerStats?: SellerStats;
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

const FALLBACK_IMAGE = "/images/bechedaw-logo.png";

function mapCategory(raw: RawCategory): Category {
  const id = raw._id ?? raw.id ?? "";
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

function mapSeller(raw: RawSeller | string, location: string) {
  if (typeof raw === "string") {
    return {
      id: raw,
      name: "Seller",
      businessName: "Bechedaw Seller",
      businessDescription: "",
      profileImage: "",
      location,
      sellerStatus: "none" as const,
      isVerified: false,
      memberSince: new Date().toISOString(),
    };
  }
  const status = raw.sellerStatus ?? raw.sellerApplicationStatus ?? "none";
  const isVerified = Boolean(raw.isSellerApproved || status === "approved");
  return {
    id: raw._id ?? raw.id ?? "",
    name: raw.name ?? "Seller",
    businessName: raw.businessName ?? raw.name ?? "Bechedaw Seller",
    businessDescription: raw.businessDescription ?? "",
    profileImage: raw.profileImage ?? raw.avatar ?? "",
    location: raw.location ?? raw.address ?? location,
    sellerStatus: status,
    isVerified,
    memberSince: raw.createdAt ?? new Date().toISOString(),
  };
}

export function mapListing(raw: RawListing): ListingWithDetails {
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
    videoUrl: raw.videoUrl,
    price: raw.price,
    originalPrice: raw.originalPrice,
    isNegotiable: raw.isNegotiable,
    warranty: raw.warranty,
    categoryId: category.id,
    condition: raw.condition,
    conditionGrade: raw.conditionGrade,
    specifications: raw.specifications,
    delivery: raw.delivery,
    location: raw.location,
    sellerId:
      typeof raw.sellerId === "string"
        ? raw.sellerId
        : (raw.sellerId._id ?? raw.sellerId.id ?? ""),
    status: raw.status,
    isFeatured: Boolean(raw.isFeatured),
    views: raw.views ?? 0,
    createdAt: raw.createdAt ?? new Date().toISOString(),
    updatedAt: raw.updatedAt ?? new Date().toISOString(),
    category,
    seller: mapSeller(raw.sellerId, raw.location),
    sellerStats: raw.sellerStats,
  };
}

type RawListingInsights = {
  similarProducts?: RawListing[];
  moreFromSeller?: RawListing[];
  relatedCategories?: RawCategory[];
  priceComparison?: PriceComparison;
  reviews?: ListingReviewItem[];
  reviewSummary?: ListingReviewSummary;
  reviewEligibility?: ReviewEligibility;
  sellerFeedback?: Partial<SellerFeedback> & { reviews?: SellerFeedbackReview[] };
};

const EMPTY_PRICE_COMPARISON: PriceComparison = {
  sufficientData: false,
  count: 0,
  minPrice: null,
  maxPrice: null,
  averagePrice: null,
  comparables: [],
};

export async function fetchListingInsights(id: string): Promise<ListingInsights | null> {
  try {
    const res = await apiFetch<RawListingInsights>(
      `/listings/${encodeURIComponent(id)}/insights`
    );
    if (!res.data) return null;
    const data = res.data;
    return {
      similarProducts: (data.similarProducts ?? []).map(mapListing),
      moreFromSeller: (data.moreFromSeller ?? []).map(mapListing),
      relatedCategories: (data.relatedCategories ?? []).map(mapCategory),
      priceComparison: data.priceComparison ?? EMPTY_PRICE_COMPARISON,
      reviews: Array.isArray(data.reviews) ? data.reviews : [],
      reviewSummary: data.reviewSummary ?? {
        averageRating: null,
        reviewCount: 0,
      },
      reviewEligibility: data.reviewEligibility ?? {
        eligible: false,
        reason: "no-order",
        alreadyReviewed: false,
      },
      sellerFeedback: {
        averageRating: data.sellerFeedback?.averageRating ?? null,
        reviewCount: data.sellerFeedback?.reviewCount ?? 0,
        reviews: Array.isArray(data.sellerFeedback?.reviews)
          ? data.sellerFeedback.reviews
          : [],
      },
    };
  } catch {
    return null;
  }
}

export type SubmittedReview = {
  _id?: string;
  id?: string;
  orderId?: string;
  listingId?: string;
  rating: number;
  comment?: string;
  content?: string;
  verifiedPurchase?: boolean;
  createdAt?: string;
};

/**
 * Submit a verified-buyer review. The backend enforces that the order belongs
 * to the signed-in buyer, is delivered, is paid, and has not been reviewed yet.
 */
export async function submitProductReview(input: {
  orderId: string;
  rating: number;
  comment: string;
}) {
  return apiFetch<SubmittedReview>("/reviews", {
    method: "POST",
    body: input,
  });
}

export type PublicSellerProfileResponse = {
  seller: {
    id: string;
    name: string;
    businessName: string;
    businessDescription: string;
    profileImage: string;
    location: string;
    sellerStatus: "none" | "pending" | "approved" | "rejected";
    isVerified: boolean;
    memberSince: string;
  };
  stats: SellerStats;
  listings: RawListing[];
  reviews: {
    _id?: string;
    rating: number;
    comment?: string;
    content?: string;
    createdAt: string;
  }[];
};

export async function fetchPublicSellerProfile(
  id: string
): Promise<PublicSellerProfileResponse | null> {
  return fetchJson<PublicSellerProfileResponse>(`/users/sellers/${encodeURIComponent(id)}`);
}

export type ProductInquiry = {
  _id: string;
  listingId: string;
  sellerId: string;
  buyerId: string;
  buyerName: string;
  question: string;
  reply?: string;
  repliedAt?: string;
  status: "open" | "answered";
  createdAt: string;
};

export async function fetchListingInquiries(listingId: string): Promise<ProductInquiry[]> {
  try {
    const res = await apiFetch<ProductInquiry[]>(
      `/inquiries/listing/${encodeURIComponent(listingId)}`
    );
    return res.data ?? [];
  } catch {
    return [];
  }
}

export async function submitProductInquiry(listingId: string, question: string) {
  return apiFetch<ProductInquiry>("/inquiries", {
    method: "POST",
    body: { listingId, question },
  });
}

export async function replyProductInquiry(inquiryId: string, reply: string) {
  return apiFetch<ProductInquiry>(`/inquiries/${encodeURIComponent(inquiryId)}/reply`, {
    method: "PATCH",
    body: { reply },
  });
}

export type ReportReason =
  | "fake_product"
  | "incorrect_description"
  | "suspicious_seller"
  | "duplicate_listing"
  | "other";

export async function submitListingReport(
  listingId: string,
  reason: ReportReason,
  details?: string
) {
  return apiFetch("/reports", {
    method: "POST",
    body: { listingId, reason, details },
  });
}

/**
 * Fetch a single listing for authenticated detail/checkout views.
 * The backend requires a Bearer JWT for GET /listings/:id.
 */
export async function fetchAuthenticatedListing(
  id: string
): Promise<ListingWithDetails | null> {
  try {
    const res = await apiFetch<RawListing>(
      `/listings/${encodeURIComponent(id)}`
    );
    return res.data ? mapListing(res.data) : null;
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
}

async function fetchJson<T>(path: string): Promise<T | null> {
  try {
    const res = await fetch(`${API_URL}${path}`, {
      cache: "no-store",
    });
    if (!res.ok) return null;
    const json = (await res.json()) as { success?: boolean; data?: T };
    return json.success ? (json.data ?? null) : null;
  } catch {
    return null;
  }
}

/**
 * Live API provider connected strictly to the Express + MongoDB backend.
 * No mock/dummy fallback — returns empty arrays or null when there is no real data.
 */
export const apiProvider: MarketplaceProvider = {
  async getFeaturedListings() {
    const data = await fetchJson<{ items: RawListing[] }>(
      "/listings?sort=newest&limit=9"
    );
    if (!data?.items || data.items.length === 0) return [];
    return data.items.slice(0, 9).map(mapListing);
  },

  async getAllListings() {
    const data = await fetchJson<{ items: RawListing[] }>("/listings?limit=100");
    if (!data?.items || data.items.length === 0) return [];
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
    params.set("limit", String(query.limit ?? 12));

    const data = await fetchJson<{
      items: RawListing[];
      pagination: { page: number; limit: number; total: number; totalPages: number };
    }>(`/listings?${params.toString()}`);

    if (!data?.items) {
      return {
        items: [],
        total: 0,
        page: query.page ?? 1,
        totalPages: 1,
        limit: query.limit ?? 12,
      };
    }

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
    if (!data) return null;
    return mapListing(data);
  },

  async getPopularCategories() {
    const data = await fetchJson<{ items: RawCategory[] }>("/categories?isActive=true");
    if (!data?.items || data.items.length === 0) return [];
    return data.items.map(mapCategory);
  },

  async getSellerById() {
    return null;
  },

  async getTestimonials(): Promise<Testimonial[]> {
    const data = await fetchJson<RawTestimonial[]>("/testimonials");
    if (!data || data.length === 0) return [];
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
