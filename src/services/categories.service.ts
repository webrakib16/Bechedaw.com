import { marketplaceProvider } from "./provider";

export function getPopularCategories() {
  return marketplaceProvider.getPopularCategories();
}
