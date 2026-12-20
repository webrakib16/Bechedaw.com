export type SellerStatus = "pending" | "approved" | "rejected";

export type Seller = {
  id: string;
  name: string;
  businessName: string;
  businessDescription: string;
  profileImage: string;
  location: string;
  sellerStatus: SellerStatus;
  memberSince: string;
  isSample?: boolean;
};
