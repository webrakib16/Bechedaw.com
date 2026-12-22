"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowUpDown, LayoutGrid, List } from "lucide-react";
import ListingCard from "@/components/ListingCard";
import EmptyState from "@/components/shared/EmptyState";
import type { ListingWithDetails } from "@/types";

type BrowseResultsClientProps = {
  items: ListingWithDetails[];
  total: number;
  page: number;
  totalPages: number;
  currentSort: string;
  queryParams: {
    q: string;
    category: string;
    condition: string;
    location: string;
    minPrice: string;
    maxPrice: string;
  };
};

export default function BrowseResultsClient({
  items,
  total,
  page,
  totalPages,
  currentSort,
  queryParams,
}: BrowseResultsClientProps) {
  const router = useRouter();
  const [view, setView] = useState<"grid" | "list">("grid");

  function handleSortChange(nextSort: string) {
    const params = new URLSearchParams();
    if (queryParams.q) params.set("q", queryParams.q);
    if (queryParams.category !== "all") params.set("category", queryParams.category);
    if (queryParams.condition !== "all") params.set("condition", queryParams.condition);
    if (queryParams.location !== "all") params.set("location", queryParams.location);
    if (queryParams.minPrice) params.set("minPrice", queryParams.minPrice);
    if (queryParams.maxPrice) params.set("maxPrice", queryParams.maxPrice);
    if (nextSort !== "newest") params.set("sort", nextSort);
    params.set("page", "1");
    router.push(`/browse?${params.toString()}`);
  }

  return (
    <div>
      {/* Top Toolbar: Result count (left) + Sort & Grid/List toggle (right) */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-brand-border/80 bg-white px-4 py-3 shadow-[0_8px_24px_-22px_rgba(111,53,7,0.35)]">
        <p className="text-xs font-medium text-muted-foreground sm:text-sm">
          Showing{" "}
          <span className="font-extrabold text-foreground">{items.length}</span>{" "}
          of <span className="font-extrabold text-foreground">{total}</span>{" "}
          listings{" "}
          <span className="hidden sm:inline">
            • Page {page} of {totalPages}
          </span>
        </p>

        <div className="flex items-center gap-2.5">
          {/* Sort Dropdown */}
          <div className="relative flex items-center">
            <ArrowUpDown
              aria-hidden="true"
              className="pointer-events-none absolute left-3 size-3.5 text-brand-orange"
            />
            <select
              aria-label="Sort listings"
              value={currentSort}
              onChange={(e) => handleSortChange(e.target.value)}
              className="h-9 cursor-pointer rounded-xl border border-brand-border bg-brand-cream/40 pl-8 pr-3 text-xs font-bold text-foreground transition-colors hover:border-brand-brown/40 focus-visible:border-brand-brown focus-visible:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange/20"
            >
              <option value="newest">Newest First</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="popular">Most Popular</option>
            </select>
          </div>

          {/* Grid / List View Switcher */}
          <div
            role="group"
            aria-label="View layout"
            className="inline-flex items-center rounded-xl border border-brand-border bg-brand-cream/40 p-0.5"
          >
            <button
              type="button"
              onClick={() => setView("grid")}
              aria-label="Grid view"
              aria-pressed={view === "grid"}
              className={`grid size-8 cursor-pointer place-items-center rounded-lg transition-all ${
                view === "grid"
                  ? "bg-brand-brown-dark text-white shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <LayoutGrid aria-hidden="true" className="size-4" />
            </button>
            <button
              type="button"
              onClick={() => setView("list")}
              aria-label="List view"
              aria-pressed={view === "list"}
              className={`grid size-8 cursor-pointer place-items-center rounded-lg transition-all ${
                view === "list"
                  ? "bg-brand-brown-dark text-white shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <List aria-hidden="true" className="size-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Listings Display */}
      {items.length === 0 ? (
        <EmptyState
          title="No matching listings found"
          description="Try clearing some filters or searching with a different keyword."
          actionLabel="Clear Filters"
          actionHref="/browse"
        />
      ) : view === "grid" ? (
        <div className="grid grid-cols-2 gap-3 sm:gap-5 xl:grid-cols-3 lg:gap-6">
          {items.map((listing) => (
            <ListingCard key={listing.id} listing={listing} variant="grid" />
          ))}
        </div>
      ) : (
        <div className="grid gap-4">
          {items.map((listing) => (
            <ListingCard key={listing.id} listing={listing} variant="list" />
          ))}
        </div>
      )}
    </div>
  );
}
