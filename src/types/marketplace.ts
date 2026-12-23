export type UserRole = "admin" | "user" | "seller";

export type OrderStatus =
  | "pending"
  | "confirmed"
  | "shipped"
  | "delivered"
  | "cancelled"
  | "refunded";

export type PaymentStatus = "unpaid" | "paid" | "failed" | "refunded";

export type PaymentMethod = "Stripe";

export type ApplicationStatus = "pending" | "approved" | "rejected";

export type UserAccount = {
  id: string;
  name: string;
  email: string;
  profileImage: string;
  phone: string;
  address: string;
  role: UserRole;
  sellerStatus?: "pending" | "approved" | "rejected";
  businessName?: string;
  businessDescription?: string;
  isBanned: boolean;
  wishlist: string[];
  createdAt: string;
  updatedAt: string;
};

export type Order = {
  id: string;
  buyerId: string;
  buyerName: string;
  buyerEmail: string;
  sellerId: string;
  sellerName: string;
  listingId: string;
  listingTitle: string;
  listingImage: string;
  amount: number;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  shippingAddress:
    | string
    | {
        name?: string;
        phone?: string;
        address?: string;
        city?: string;
        state?: string;
        postalCode?: string;
        country?: string;
      };
  createdAt: string;
  updatedAt: string;
};

export type PaymentRecord = {
  id: string;
  orderId: string;
  transactionId: string;
  buyerName: string;
  sellerName: string;
  amount: number;
  method: PaymentMethod;
  status: "pending" | "paid" | "failed" | "refunded";
  createdAt: string;
};

export type Review = {
  id: string;
  orderId: string;
  reviewerId: string;
  reviewerName: string;
  sellerId: string;
  sellerName: string;
  listingId: string;
  listingTitle: string;
  rating: number;
  comment: string;
  createdAt: string;
};

export type SellerApplication = {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  businessName: string;
  businessDescription: string;
  nidOrDocument: string;
  status: ApplicationStatus;
  reviewedBy?: string;
  reviewedAt?: string;
  createdAt: string;
};

export type ListingQuery = {
  q?: string;
  category?: string;
  condition?: string;
  location?: string;
  minPrice?: number;
  maxPrice?: number;
  sort?: "newest" | "price-asc" | "price-desc" | "popular";
  page?: number;
  limit?: number;
};
