export type SellerStatus = "none" | "pending" | "approved" | "rejected";

export type SellerStats = {
  isVerified: boolean;
  averageRating: number | null;
  reviewCount: number;
  completedOrders: number;
  activeListings: number;
  responseRate: number | null;
  responseTimeHours: number | null;
};

export type Seller = {
  id: string;
  name: string;
  businessName: string;
  businessDescription: string;
  profileImage: string;
  location: string;
  sellerStatus: SellerStatus;
  isVerified?: boolean;
  memberSince: string;
};
