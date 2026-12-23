import {
  getId,
  getOrderPerson,
  type ApiCategory,
  type ApiListing,
  type ApiOrder,
} from "@/services/dashboardApi";

export function getListingCategoryName(
  listing: ApiListing,
  categories: ApiCategory[] = []
) {
  const category = listing.categoryId;
  if (category && typeof category === "object" && category.name) {
    return category.name;
  }
  const categoryId =
    typeof category === "string" ? category : getId(category ?? undefined);
  return (
    categories.find((item) => getId(item) === categoryId)?.name ?? "General"
  );
}

export function getBuyerInfo(order: ApiOrder) {
  const buyer = getOrderPerson(order.buyerId);
  const fallback = getOrderPerson(order.buyer);
  return {
    name: buyer?.name || fallback?.name || "Buyer",
    email: buyer?.email || fallback?.email,
    phone: buyer?.phone,
    avatar: buyer?.avatar || fallback?.avatar,
  };
}

export function getSellerInfo(order: ApiOrder) {
  const seller = getOrderPerson(order.sellerId);
  return {
    name: seller?.name || "Seller",
    email: seller?.email,
    avatar: seller?.avatar,
  };
}

export function isOrderPaid(order: ApiOrder) {
  return (
    order.paymentStatus === "paid" || order.paymentStatus === "completed"
  );
}

/** Seller can mark a paid, not-yet-shipped order as shipped. */
export function canMarkShipped(order: ApiOrder) {
  const status = String(order.status);
  return (
    isOrderPaid(order) &&
    ["pending", "confirmed", "paid"].includes(status)
  );
}

export function canMarkDelivered(order: ApiOrder) {
  return order.status === "shipped";
}

/** Pending shipment = paid order not shipped/delivered/cancelled yet. */
export function isPendingShipment(order: ApiOrder) {
  const status = String(order.status);
  return (
    isOrderPaid(order) &&
    ["pending", "confirmed", "paid"].includes(status)
  );
}

export function normalizeListingStatus(status: string) {
  return status === "approved" ? "active" : status;
}

export function listingStatusLabel(status: string) {
  const normalized = normalizeListingStatus(status);
  return normalized.charAt(0).toUpperCase() + normalized.slice(1);
}

export function isValidHttpUrl(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

export function getOrderBuyerId(order: ApiOrder): string {
  return getId(order.buyerId);
}
