"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import ListingCard from "@/components/ListingCard";
import { fetchAuthenticatedListing } from "@/services/apiProvider";
import type { Category, ListingWithDetails } from "@/types";

const RECENTLY_VIEWED_KEY = "bechedaw_recently_viewed";
const MAX_RECENT = 8;

export function recordRecentlyViewed(listingId: string) {
  try {
    const raw = window.localStorage.getItem(RECENTLY_VIEWED_KEY);
    const parsed = raw ? (JSON.parse(raw) as string[]) : [];
    const next = [listingId, ...parsed.filter((id) => id !== listingId)].slice(
      0,
      MAX_RECENT
    );
    window.localStorage.setItem(RECENTLY_VIEWED_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota/access errors
  }
}

export default function RelatedListingsSection({
  currentId,
  similarProducts,
  moreFromSeller,
  relatedCategories,
}: {
  currentId: string;
  similarProducts: ListingWithDetails[];
  moreFromSeller: ListingWithDetails[];
  relatedCategories: Category[];
}) {
  const [recentlyViewed, setRecentlyViewed] = useState<ListingWithDetails[]>([]);

  useEffect(() => {
    let active = true;
    try {
      const raw = window.localStorage.getItem(RECENTLY_VIEWED_KEY);
      const ids = raw
        ? (JSON.parse(raw) as string[]).filter((id) => id !== currentId).slice(0, 4)
        : [];
      if (ids.length === 0) return;

      Promise.allSettled(ids.map((id) => fetchAuthenticatedListing(id))).then(
        (results) => {
          if (!active) return;
          const items = results
            .filter(
              (r): r is PromiseFulfilledResult<ListingWithDetails | null> =>
                r.status === "fulfilled" && r.value !== null
            )
            .map((r) => r.value!)
            .filter((item) => item.status === "approved" || item.status === "active");
          setRecentlyViewed(items);
        }
      );
    } catch {
      // Ignore storage errors
    }

    return () => {
      active = false;
    };
  }, [currentId]);

  return (
    <div className="mt-12 grid gap-10">
      {similarProducts.length > 0 ? (
        <section>
          <h2 className="text-xl font-extrabold tracking-[-0.03em] text-foreground sm:text-2xl">
            Similar Products
          </h2>
          <div className="mt-4 grid grid-cols-2 gap-3.5 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
            {similarProducts.slice(0, 4).map((item) => (
              <ListingCard key={item.id} listing={item} />
            ))}
          </div>
        </section>
      ) : null}

      {moreFromSeller.length > 0 ? (
        <section>
          <h2 className="text-xl font-extrabold tracking-[-0.03em] text-foreground sm:text-2xl">
            More from This Seller
          </h2>
          <div className="mt-4 grid grid-cols-2 gap-3.5 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
            {moreFromSeller.map((item) => (
              <ListingCard key={item.id} listing={item} />
            ))}
          </div>
        </section>
      ) : null}

      {relatedCategories.length > 0 ? (
        <section>
          <h2 className="text-xl font-extrabold tracking-[-0.03em] text-foreground sm:text-2xl">
            Related Categories
          </h2>
          <div className="mt-4 flex flex-wrap gap-2.5">
            {relatedCategories.map((cat) => (
              <Link
                key={cat.id}
                href={`/browse?category=${encodeURIComponent(cat.slug)}`}
                className="rounded-full border border-brand-border bg-white px-4 py-2 text-sm font-bold text-brand-brown-dark transition-colors hover:border-brand-orange hover:bg-[#fff3e2]"
              >
                {cat.name}
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      {recentlyViewed.length > 0 ? (
        <section>
          <h2 className="text-xl font-extrabold tracking-[-0.03em] text-foreground sm:text-2xl">
            Recently Viewed Products
          </h2>
          <div className="mt-4 grid grid-cols-2 gap-3.5 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
            {recentlyViewed.map((item) => (
              <ListingCard key={item.id} listing={item} />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
