import type { Category } from "./category";
import type { Seller } from "./seller";

export type ListingCondition = "new" | "like-new" | "used" | "refurbished";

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
  price: number;
  categoryId: string;
  condition: ListingCondition;
  location: string;
  sellerId: string;
  status: ListingStatus;
  isFeatured: boolean;
  views: number;
  createdAt: string;
  updatedAt: string;
  isSample?: boolean;
};

export type ListingWithDetails = Listing & {
  category: Category;
  seller: Seller;
};
