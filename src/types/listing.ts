import type { Category } from "./category";
import type { Seller, SellerStats } from "./seller";

export type ListingCondition = "new" | "like-new" | "used" | "refurbished";

export type ListingConditionGrade = "like-new" | "good" | "fair";

export type ListingDelivery = {
  available?: boolean;
  estimatedDays?: string;
  shippingCharge?: number;
  pickupAvailable?: boolean;
  returnPolicy?: string;
};

export type ListingStatus =
  | "pending"
  | "approved"
  | "rejected"
  | "sold"
  | "active";

export type Listing = {
  id: string;
  title: string;
  description: string;
  images: string[];
  videoUrl?: string;
  price: number;
  originalPrice?: number;
  isNegotiable?: boolean;
  warranty?: string;
  categoryId: string;
  condition: ListingCondition;
  conditionGrade?: ListingConditionGrade;
  specifications?: Record<string, string>;
  delivery?: ListingDelivery;
  location: string;
  sellerId: string;
  status: ListingStatus;
  isFeatured: boolean;
  views: number;
  createdAt: string;
  updatedAt: string;
};

export type ListingWithDetails = Listing & {
  category: Category;
  seller: Seller;
  sellerStats?: SellerStats;
};

export type PriceComparison = {
  sufficientData: boolean;
  count: number;
  minPrice: number | null;
  maxPrice: number | null;
  averagePrice: number | null;
  comparables: {
    id: string;
    title: string;
    price: number;
    condition: ListingCondition;
    location: string;
    image: string;
  }[];
};

export type ListingReviewItem = {
  id: string;
  listingId: string;
  listingTitle?: string;
  rating: number;
  comment: string;
  createdAt: string;
  verifiedPurchase: boolean;
  reviewerName: string;
  reviewerAvatar?: string;
};

export type ListingReviewSummary = {
  averageRating: number | null;
  reviewCount: number;
};

export type ReviewEligibilityReason =
  | "eligible"
  | "no-order"
  | "not-delivered"
  | "not-paid"
  | "already-reviewed"
  | "own-listing"
  | null;

export type ReviewEligibility = {
  eligible: boolean;
  orderId?: string;
  reason: ReviewEligibilityReason;
  alreadyReviewed: boolean;
};

export type SellerFeedbackReview = ListingReviewItem & {
  listingTitle?: string;
};

export type SellerFeedback = {
  averageRating: number | null;
  reviewCount: number;
  reviews: SellerFeedbackReview[];
};

export type ListingInsights = {
  similarProducts: ListingWithDetails[];
  moreFromSeller: ListingWithDetails[];
  relatedCategories: Category[];
  priceComparison: PriceComparison;
  reviews: ListingReviewItem[];
  reviewSummary: ListingReviewSummary;
  reviewEligibility: ReviewEligibility;
  sellerFeedback: SellerFeedback;
};
