import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { searchListings } from "@/services/listings.service";
import CompactListingCard from "./CompactListingCard";

export default async function RecommendedForYou() {
  const { items } = await searchListings({ sort: "newest", limit: 5 });

  return (
    <section className="bg-white pb-14 pt-6 sm:pb-16 sm:pt-8">
      <div className="mx-auto w-full max-w-[1600px] px-5 sm:px-6 md:px-8 lg:px-12 2xl:px-16">
        <div className="flex items-center justify-between gap-4">
          <h2 className="font-sans text-xl font-extrabold tracking-[-0.025em] text-foreground sm:text-2xl">
            Recommended for You
          </h2>
          <Link
            href="/browse"
            className="inline-flex shrink-0 items-center gap-1.5 text-sm font-bold text-brand-brown-dark transition-colors hover:text-brand-orange"
          >
            View all recommendations
            <ArrowRight aria-hidden="true" className="size-4" strokeWidth={2.2} />
          </Link>
        </div>

        {items.length === 0 ? (
          <p className="mt-6 rounded-2xl border border-dashed border-brand-border bg-brand-cream/40 px-6 py-10 text-center text-sm text-muted-foreground">
            No listings available yet.
          </p>
        ) : (
          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {items.map((listing) => (
              <CompactListingCard key={listing.id} listing={listing} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
