"use client";

import { Heart } from "lucide-react";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import { useWishlist } from "@/components/providers/WishlistProvider";
import EmptyState from "@/components/shared/EmptyState";
import PageHeader from "@/components/shared/PageHeader";
import ListingCard from "@/components/ListingCard";
import { Spinner } from "@/components/ui/spinner";

export default function WishlistContent() {
  const { favorites, count, loading } = useWishlist();

  return (
    <>
      <Navbar />
      <main className="flex-1 bg-background">
        <PageHeader
          eyebrow="Saved Items"
          title="My Wishlist"
          description="Items you save from any listing card appear here automatically and stay synced to your account."
          backHref="/"
        >
          {count > 0 ? (
            <span className="inline-flex items-center gap-2 rounded-full border border-brand-border bg-white px-4 py-2 text-sm font-bold text-brand-brown-dark">
              <Heart
                aria-hidden="true"
                className="size-4 fill-brand-orange text-brand-orange"
              />
              {count} {count === 1 ? "saved item" : "saved items"}
            </span>
          ) : null}
        </PageHeader>

        <section className="mx-auto w-full max-w-[1600px] px-5 py-10 sm:px-6 md:px-8 lg:px-12 lg:py-14 2xl:px-16">
          {loading ? (
            <div className="flex min-h-[35vh] flex-col items-center justify-center gap-3 text-center">
              <Spinner className="size-7 text-brand-brown-dark" />
              <p className="text-sm font-medium text-muted-foreground">
                Loading your wishlist...
              </p>
            </div>
          ) : favorites.length === 0 ? (
            <EmptyState
              icon={Heart}
              title="Your wishlist is empty"
              description="Tap the heart on any listing to save it here. Saved items sync automatically to your account."
              actionLabel="Browse Listings"
              actionHref="/browse"
            />
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
              {favorites.map((entry) => (
                <ListingCard
                  key={entry.listingId}
                  listing={entry.listing}
                  variant="grid"
                />
              ))}
            </div>
          )}
        </section>
      </main>
      <Footer />
    </>
  );
}
