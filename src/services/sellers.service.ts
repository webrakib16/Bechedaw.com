import { marketplaceProvider } from "./provider";

export function getSellerById(id: string) {
  return marketplaceProvider.getSellerById(id);
}
