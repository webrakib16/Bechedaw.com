import {
  mockOrders,
  mockPayments,
  mockReviews,
  mockSellerApplications,
  mockUsers,
  monthlyTrendData,
} from "@/data/mock/dashboard";
import { mockCategories } from "@/data/mock/categories";
import { mockListings } from "@/data/mock/listings";

// Simple helpers for Phase 1 & 2 dashboards.
// In Part C, replace these with Express API calls using BetterAuth JWT tokens.

export function getMockUsers() {
  return mockUsers;
}

export function getMockOrders() {
  return mockOrders;
}

export function getMockOrderById(id: string) {
  return mockOrders.find((order) => order.id === id) ?? null;
}

export function getMockPayments() {
  return mockPayments;
}

export function getMockReviews() {
  return mockReviews;
}

export function getMockSellerApplications() {
  return mockSellerApplications;
}

export function getMockAdminListings() {
  return mockListings;
}

export function getMockCategories() {
  return mockCategories;
}

export function getMonthlyTrends() {
  return monthlyTrendData;
}
