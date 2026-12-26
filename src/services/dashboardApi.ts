import { apiFetch } from "@/lib/api";

// Lightweight response types matching C:\Project\Bechedaw.com-server endpoints.
// Every helper uses apiFetch() which sends credentials + Bearer JWT.

export type ApiShippingAddress = {
  name?: string;
  phone?: string;
  address?: string;
  city?: string;
  state?: string;
  postalCode?: string;
  country?: string;
};

export type ApiOrder = {
  _id?: string;
  id?: string;
  buyerId?:
    | string
    | {
        _id?: string;
        id?: string;
        name?: string;
        email?: string;
        phone?: string;
        avatar?: string;
        profileImage?: string;
      };
  sellerId?:
    | string
    | {
        _id?: string;
        id?: string;
        name?: string;
        email?: string;
        phone?: string;
        avatar?: string;
        profileImage?: string;
      };
  listingId?:
    | string
    | {
        _id?: string;
        id?: string;
        title?: string;
        images?: string[];
        price?: number;
        description?: string;
      };
  listing?: { _id?: string; title?: string; images?: string[]; price?: number };
  buyer?: {
    _id?: string;
    id?: string;
    name?: string;
    email?: string;
    avatar?: string;
    profileImage?: string;
  };
  amount: number;
  status: "pending" | "confirmed" | "shipped" | "delivered" | "cancelled" | "refunded";
  paymentStatus: "unpaid" | "pending" | "paid" | "completed" | "failed" | "refunded";
  shippingAddress: string | ApiShippingAddress;
  notes?: string;
  createdAt: string;
  updatedAt?: string;
};

export type ApiReview = {
  _id?: string;
  id?: string;
  orderId: string;
  listingId?: string;
  sellerId?: string;
  reviewerId?: string;
  listing?: { _id?: string; title?: string; images?: string[] };
  reviewer?: {
    _id?: string;
    name?: string;
    email?: string;
    avatar?: string;
    profileImage?: string;
  };
  rating: number;
  comment?: string;
  content?: string;
  createdAt: string;
};

export type ApiListing = {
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
  categoryId?:
    | string
    | {
        _id?: string;
        name?: string;
        slug?: string;
      };
  sellerId?:
    | string
    | {
        _id?: string;
        id?: string;
        name?: string;
        email?: string;
        phone?: string;
        avatar?: string;
        profileImage?: string;
        businessName?: string;
      };
  condition: "new" | "like-new" | "used" | "refurbished";
  conditionGrade?: "like-new" | "good" | "fair";
  specifications?: Record<string, string>;
  delivery?: {
    available?: boolean;
    estimatedDays?: string;
    shippingCharge?: number;
    pickupAvailable?: boolean;
    returnPolicy?: string;
  };
  location: string;
  status: "pending" | "approved" | "rejected" | "sold" | "active";
  isFeatured?: boolean;
  views?: number;
  rejectionReason?: string;
  createdAt: string;
  updatedAt?: string;
};

export type ApiCategory = {
  _id?: string;
  id?: string;
  name: string;
  slug: string;
  description?: string;
  image?: string;
  isActive: boolean;
  sortOrder?: number;
  createdAt?: string;
  updatedAt?: string;
};

export type ApiUser = {
  _id?: string;
  id?: string;
  name: string;
  email: string;
  role: "user" | "seller" | "admin";
  sellerStatus?: string;
  sellerApplicationStatus?: string;
  isSellerApproved?: boolean;
  isBanned?: boolean;
  phone?: string;
  address?: string;
  avatar?: string;
  profileImage?: string;
  businessName?: string;
  businessDescription?: string;
  createdAt?: string;
  updatedAt?: string;
};

export type ApiSellerApplication = {
  _id?: string;
  id?: string;
  userId: string;
  user?: {
    _id?: string;
    id?: string;
    name?: string;
    email?: string;
    role?: string;
    sellerStatus?: string;
    phone?: string;
    avatar?: string;
    profileImage?: string;
    businessName?: string;
  };
  businessName: string;
  businessDescription?: string;
  nidOrDocument?: string;
  status: "pending" | "approved" | "rejected";
  rejectionReason?: string;
  createdAt: string;
  updatedAt?: string;
};

export type ApiNotification = {
  _id?: string;
  id?: string;
  recipientId?: string;
  type: string;
  title: string;
  message: string;
  link?: string;
  isRead: boolean;
  createdAt: string;
};

export type ApiPayment = {
  _id?: string;
  id?: string;
  orderId: string;
  transactionId?: string;
  buyerId?: string | { name?: string; email?: string };
  sellerId?: string | { name?: string; email?: string };
  amount: number;
  currency?: string;
  method?: string;
  status: string;
  createdAt: string;
};

export type AdminAnalytics = {
  overview: {
    totalUsers: number;
    totalSellers: number;
    pendingSellers: number;
    approvedSellers: number;
    rejectedSellers: number;
    totalListings: number;
    listingStatusCounts: Record<string, number>;
    totalOrders: number;
    paidOrders: number;
    totalRevenue: number;
  };
  listingStatusDistribution: { status: string; count: number }[];
  monthlyOrderRevenueTrends: {
    year: number;
    month: number;
    orders: number;
    revenue: number;
  }[];
  monthlyListingTrends: { year: number; month: number; listings: number }[];
  popularCategories: {
    categoryId?: string;
    name: string;
    slug?: string;
    listingCount: number;
  }[];
  sellerApplications: {
    byStatus: { status: string; count: number }[];
    monthlyTrends: {
      year: number;
      month: number;
      status: string;
      count: number;
    }[];
  };
  topSellers: {
    sellerId?: string;
    name?: string;
    email?: string;
    totalOrders: number;
    totalRevenue: number;
  }[];
};

export function getId(doc?: { _id?: string; id?: string } | string | null): string {
  if (!doc) return "";
  if (typeof doc === "string") return doc;
  return doc._id ?? doc.id ?? "";
}

export function formatShippingAddress(
  shippingAddress?: string | ApiShippingAddress | null
): string {
  if (!shippingAddress) return "";
  if (typeof shippingAddress === "string") return shippingAddress;

  const cityLine = [
    shippingAddress.city,
    shippingAddress.state,
    shippingAddress.postalCode,
  ]
    .filter((part) => Boolean(part && part.trim()))
    .join(", ");

  return [
    shippingAddress.name,
    shippingAddress.phone,
    shippingAddress.address,
    cityLine,
    shippingAddress.country,
  ]
    .filter((part) => Boolean(part && part.trim()))
    .join(", ");
}

export function getOrderListingTitle(order: ApiOrder): string {
  if (order.listing?.title) return order.listing.title;
  if (order.listingId && typeof order.listingId === "object" && order.listingId.title) {
    return order.listingId.title;
  }
  return "Marketplace Item";
}

export function getOrderListingImage(order: ApiOrder): string {
  if (order.listing?.images?.[0]) return order.listing.images[0];
  if (order.listingId && typeof order.listingId === "object" && order.listingId.images?.[0]) {
    return order.listingId.images[0];
  }
  return "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=900&q=80";
}

export function getOrderListingId(order: ApiOrder): string {
  return getId(order.listingId);
}

export function getOrderPerson(
  person?: string | { _id?: string; id?: string; name?: string; email?: string; phone?: string; avatar?: string; profileImage?: string } | null
): { name: string; email?: string; phone?: string; avatar?: string } | null {
  if (!person || typeof person === "string") return null;
  return {
    name: person.name || "",
    email: person.email,
    phone: person.phone,
    avatar: person.avatar || person.profileImage,
  };
}

export function getPersonName(
  person?: string | { name?: string } | null,
  fallback = "Member"
): string {
  if (!person) return fallback;
  if (typeof person === "string") return fallback;
  return person.name || fallback;
}

const MONTH_NAMES = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export function formatMonthLabel(month?: number): string {
  if (!month || month < 1 || month > 12) return "—";
  return MONTH_NAMES[month - 1];
}

// ---------- User (Buyer) ----------
export type UserAnalytics = {
  overview: { totalOrders: number; totalAmountSpent: number; wishlistCount: number };
  recentOrders: ApiOrder[];
  recentReviews: ApiReview[];
};

export const dashboardApi = {
  // User
  getUserAnalytics: () => apiFetch<UserAnalytics>("/admin/user-analytics").then((r) => r.data),
  getOrders: (params = "") =>
    apiFetch<{ items: ApiOrder[] }>(`/orders${params ? `?${params}` : ""}`).then((r) => r.data.items ?? []),
  getOrderById: (id: string) => apiFetch<ApiOrder>(`/orders/${id}`).then((r) => r.data),
  markOrderShipped: (id: string) => apiFetch<ApiOrder>(`/orders/${id}/ship`, { method: "PATCH" }).then((r) => r.data),
  markOrderDelivered: (id: string) => apiFetch<ApiOrder>(`/orders/${id}/deliver`, { method: "PATCH" }).then((r) => r.data),
  cancelOrder: (id: string) => apiFetch<ApiOrder>(`/orders/${id}/cancel`, { method: "PATCH" }).then((r) => r.data),
  verifyStripeSession: (sessionId: string) =>
    apiFetch<{ verified: boolean; order: ApiOrder }>("/payments/verify-session", {
      method: "POST",
      body: { sessionId },
    }).then((r) => r.data),

  getMyReviews: () => apiFetch<ApiReview[]>("/reviews/me").then((r) => r.data ?? []),
  createReview: (orderId: string, rating: number, comment: string) =>
    apiFetch<ApiReview>("/reviews", {
      method: "POST",
      body: { orderId, rating, comment },
    }).then((r) => r.data),

  getMySellerApplication: () =>
    apiFetch<ApiSellerApplication | null>("/users/me/seller-application").then((r) => r.data),
  submitSellerApplication: (body: {
    businessName: string;
    businessDescription: string;
    nidOrDocument?: string;
  }) =>
    apiFetch<ApiSellerApplication>("/users/me/seller-application", {
      method: "POST",
      body,
    }).then((r) => r.data),

  updateProfile: (body: {
    name?: string;
    phone?: string;
    address?: string;
    profileImage?: string;
    businessName?: string;
    businessDescription?: string;
  }) => apiFetch<ApiUser>("/users/me", { method: "PATCH", body }).then((r) => r.data),

  // Seller
  getSellerAnalytics: () =>
    apiFetch<{
      overview: {
        totalListings: number;
        listingCounts: Record<string, number>;
        totalOrdersReceived: number;
        totalSalesRevenue: number;
        pendingShipments: number;
      };
      monthlySalesTrends: { year: number; month: number; orders: number; revenue: number }[];
      recentOrders: ApiOrder[];
    }>("/admin/seller-analytics").then((r) => r.data),
  getMyListings: () =>
    apiFetch<{ items: ApiListing[] }>("/listings/seller/me").then((r) => r.data.items ?? []),
  getListingById: (id: string) => apiFetch<ApiListing>(`/listings/${id}`).then((r) => r.data),
  createListing: (body: {
    title: string;
    description: string;
    categoryId: string;
    condition: string;
    price: number;
    location: string;
    images: string[];
  }) => apiFetch<ApiListing>("/listings", { method: "POST", body }).then((r) => r.data),
  updateListing: (id: string, body: Record<string, unknown>) =>
    apiFetch<ApiListing>(`/listings/${id}`, { method: "PATCH", body }).then((r) => r.data),
  deleteListing: (id: string) =>
    apiFetch<{ id: string; archived?: boolean }>(`/listings/${id}`, {
      method: "DELETE",
    }).then((r) => r.data),
  promoteListing: (id: string, isFeatured = true) =>
    apiFetch<ApiListing>(`/listings/${id}/promote`, {
      method: "PATCH",
      body: { isFeatured },
    }).then((r) => r.data),

  // Notifications
  getNotifications: (limit = 20) =>
    apiFetch<{ items: ApiNotification[]; unreadCount: number }>(
      `/notifications?limit=${limit}`
    ).then((r) => r.data),
  markNotificationRead: (id: string) =>
    apiFetch<ApiNotification>(`/notifications/${id}/read`, {
      method: "PATCH",
    }).then((r) => r.data),
  markAllNotificationsRead: () =>
    apiFetch<{ modifiedCount: number }>("/notifications/read-all", {
      method: "PATCH",
    }).then((r) => r.data),

  // Admin
  getAdminAnalytics: () =>
    apiFetch<AdminAnalytics>("/admin/analytics").then((r) => r.data),

  getAllUsers: (search = "") =>
    apiFetch<{ items: ApiUser[] }>(
      `/users?limit=100${search ? `&search=${encodeURIComponent(search)}` : ""}`
    ).then((r) => r.data.items ?? []),
  banUser: (id: string, isBanned: boolean) =>
    apiFetch<ApiUser>(`/users/${id}/ban`, { method: "PATCH", body: { isBanned } }).then((r) => r.data),
  promoteToSeller: (id: string) =>
    apiFetch<ApiUser>(`/users/${id}/promote-seller`, { method: "PATCH" }).then((r) => r.data),

  getSellerAccounts: async () => {
    const users = await apiFetch<{ items: ApiUser[] }>("/users?limit=100").then(
      (r) => r.data.items ?? []
    );
    return users.filter(
      (user) =>
        user.role === "seller" ||
        (user.sellerStatus && user.sellerStatus !== "none") ||
        (user.sellerApplicationStatus &&
          user.sellerApplicationStatus !== "none")
    );
  },
  getSellerApplications: (status = "") =>
    apiFetch<{ items: ApiSellerApplication[] }>(
      `/users/seller-applications?limit=100${status && status !== "all" ? `&status=${status}` : ""}`
    ).then((r) => r.data.items ?? []),
  approveSeller: (userId: string) =>
    apiFetch(`/users/${userId}/approve-seller`, { method: "PATCH" }),
  rejectSeller: (userId: string, reason?: string) =>
    apiFetch(`/users/${userId}/reject-seller`, { method: "PATCH", body: { reason } }),

  getAdminListings: () =>
    apiFetch<{ items: ApiListing[] }>("/listings?limit=100&status=all").then((r) => r.data.items ?? []),
  approveListing: (id: string) =>
    apiFetch<ApiListing>(`/listings/${id}/approve`, { method: "PATCH" }).then((r) => r.data),
  rejectListing: (id: string, reason?: string) =>
    apiFetch<ApiListing>(`/listings/${id}/reject`, { method: "PATCH", body: { reason } }).then((r) => r.data),
  toggleFeatureListing: (id: string, isFeatured: boolean) =>
    apiFetch<ApiListing>(`/listings/${id}/feature`, { method: "PATCH", body: { isFeatured } }).then((r) => r.data),

  getCategories: () =>
    apiFetch<{ items: ApiCategory[] }>("/categories?limit=100").then((r) => r.data.items ?? []),
  createCategory: (body: {
    name: string;
    slug: string;
    description?: string;
    image?: string;
    isActive?: boolean;
    sortOrder?: number;
  }) => apiFetch<ApiCategory>("/categories", { method: "POST", body }).then((r) => r.data),
  updateCategory: (id: string, body: Record<string, unknown>) =>
    apiFetch<ApiCategory>(`/categories/${id}`, { method: "PATCH", body }).then((r) => r.data),
  deleteCategory: (id: string) =>
    apiFetch(`/categories/${id}`, { method: "DELETE" }),

  getPayments: () =>
    apiFetch<{ items: ApiPayment[] }>("/payments?limit=100").then((r) => r.data.items ?? []),

  getAllReviews: () =>
    apiFetch<{ items: ApiReview[] }>("/reviews?limit=100").then((r) => r.data.items ?? []),
  deleteReview: (id: string) =>
    apiFetch(`/reviews/${id}`, { method: "DELETE" }),
};
