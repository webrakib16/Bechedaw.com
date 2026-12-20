import type { Category } from "@/types";

const createdAt = "2026-01-10T09:00:00.000Z";

export const mockCategories: Category[] = [
  {
    id: "cat-electronics",
    name: "Electronics",
    slug: "electronics",
    description: "Phones, laptops, cameras and everyday gadgets.",
    image:
      "https://images.unsplash.com/photo-1498049794561-7780e7231661?auto=format&fit=crop&w=900&q=80",
    isActive: true,
    createdAt,
    isSample: true,
  },
  {
    id: "cat-furniture",
    name: "Furniture",
    slug: "furniture",
    description: "Chairs, tables, sofas and home decor.",
    image:
      "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=900&q=80",
    isActive: true,
    createdAt,
    isSample: true,
  },
  {
    id: "cat-vehicles",
    name: "Vehicles",
    slug: "vehicles",
    description: "Bicycles, motorcycles, cars and spare parts.",
    image:
      "https://images.unsplash.com/photo-1494976388531-d1058494cdd8?auto=format&fit=crop&w=900&q=80",
    isActive: true,
    createdAt,
    isSample: true,
  },
  {
    id: "cat-books",
    name: "Books",
    slug: "books",
    description: "Novels, textbooks, comics and magazines.",
    image:
      "https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=900&q=80",
    isActive: true,
    createdAt,
    isSample: true,
  },
  {
    id: "cat-fashion",
    name: "Fashion",
    slug: "fashion",
    description: "Clothing, shoes, bags and accessories.",
    image:
      "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=900&q=80",
    isActive: true,
    createdAt,
    isSample: true,
  },
  {
    id: "cat-home-appliances",
    name: "Home Appliances",
    slug: "home-appliances",
    description: "Fridges, washing machines and kitchen gear.",
    image:
      "https://images.unsplash.com/photo-1556911220-bff31c812dba?auto=format&fit=crop&w=900&q=80",
    isActive: true,
    createdAt,
    isSample: true,
  },
];
