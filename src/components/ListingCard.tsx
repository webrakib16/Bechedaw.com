"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Eye, Heart, MapPin, ShoppingCart } from "lucide-react";
import { useCart } from "@/components/providers/CartProvider";
import { useWishlist } from "@/components/providers/WishlistProvider";
import ConditionBadge from "@/components/shared/ConditionBadge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { formatPrice } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { ListingWithDetails } from "@/types";

export default function ListingCard({
  listing,
  variant = "grid",
}: {
  listing: ListingWithDetails;
  variant?: "grid" | "list";
}) {
  const { isFavorite, toggleFavorite } = useWishlist();
  const { isInCart, addToCart } = useCart();
  const [busy, setBusy] = useState<"wishlist" | "cart" | null>(null);

  const saved = isFavorite(listing.id);
  const inCart = isInCart(listing.id);

  async function handleWishlist() {
    if (busy) return;
    setBusy("wishlist");
    try {
      await toggleFavorite(listing);
    } finally {
      setBusy(null);
    }
  }

  async function handleAddToCart() {
    if (busy) return;
    setBusy("cart");
    try {
      await addToCart(listing);
    } finally {
      setBusy(null);
    }
  }

  if (variant === "list") {
    return (
      <Card className="group flex h-full flex-col gap-0 overflow-hidden rounded-2xl border border-brand-border/80 bg-white p-0 ring-0 shadow-[0_10px_28px_-24px_rgba(111,53,7,0.35)] transition-all duration-300 hover:border-brand-orange/50 hover:shadow-[0_18px_36px_-26px_rgba(111,53,7,0.45)] sm:flex-row">
        <div className="relative aspect-[4/3] w-full shrink-0 overflow-hidden bg-secondary sm:aspect-auto sm:w-56 md:w-64">
          <Image
            src={listing.images[0]}
            alt={listing.title}
            fill
            sizes="(min-width: 768px) 256px, (min-width: 640px) 224px, 100vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
          <ConditionBadge
            condition={listing.condition}
            className="absolute left-3 top-3 border-white/70 bg-white/95 shadow-xs backdrop-blur-sm"
          />
          <button
            type="button"
            onClick={() => void handleWishlist()}
            disabled={busy === "wishlist"}
            aria-label={saved ? "Remove from wishlist" : "Add to wishlist"}
            aria-pressed={saved}
            className="absolute right-3 top-3 grid size-9 cursor-pointer place-items-center rounded-full border border-white/70 bg-white/95 text-foreground/70 shadow-sm backdrop-blur-sm transition-colors hover:text-brand-brown-dark disabled:cursor-wait disabled:opacity-70"
          >
            <Heart
              aria-hidden="true"
              className={`size-4 ${saved ? "fill-brand-orange text-brand-orange" : ""}`}
              strokeWidth={2}
            />
          </button>
        </div>

        <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="rounded-full bg-secondary px-2.5 py-0.5 text-[0.68rem] font-bold uppercase tracking-[0.06em] text-brand-brown-dark">
                {listing.category.name}
              </span>
              <span className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground">
                <Eye aria-hidden="true" className="size-3.5 text-brand-orange" />
                {listing.views} views
              </span>
            </div>

            <h3 className="mt-2.5 line-clamp-1 text-base font-extrabold tracking-[-0.02em] text-foreground sm:text-lg">
              {listing.title}
            </h3>

            <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-muted-foreground sm:text-sm">
              {listing.description}
            </p>
          </div>

          <div className="mt-4 flex flex-wrap items-end justify-between gap-3 border-t border-brand-border/60 pt-3.5">
            <div>
              <p className="text-lg font-extrabold tracking-[-0.02em] text-brand-brown-dark sm:text-xl">
                {formatPrice(listing.price)}
              </p>
              <p className="mt-0.5 inline-flex items-center gap-1 text-xs font-medium text-muted-foreground">
                <MapPin aria-hidden="true" className="size-3.5 text-brand-orange" />
                {listing.location}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => void handleAddToCart()}
                disabled={busy === "cart"}
                className="h-10 gap-2 rounded-xl border-brand-border bg-white px-4 text-xs font-bold text-brand-brown-dark hover:bg-secondary sm:text-sm"
              >
                <ShoppingCart aria-hidden="true" className="size-4" />
                {inCart ? "In Cart" : "Add to Cart"}
              </Button>
              <Button
                asChild
                className="h-10 gap-2 rounded-xl bg-brand-brown-dark px-5 text-xs font-bold text-white hover:bg-[#5c2c06] sm:text-sm"
              >
                <Link href={`/listings/${listing.id}`}>
                  View Details
                  <ArrowRight
                    aria-hidden="true"
                    className="size-4 transition-transform group-hover:translate-x-0.5"
                    strokeWidth={2.4}
                  />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </Card>
    );
  }
        /* Component  */
  return (
    <Card
      className={cn(
        "group flex h-full flex-col gap-0 overflow-hidden rounded-2xl border border-brand-border/80 bg-white py-0 ring-0 shadow-[0_12px_32px_-26px_rgba(111,53,7,0.4)] transition-all duration-300 hover:-translate-y-1 hover:border-brand-orange/50 hover:shadow-[0_24px_46px_-28px_rgba(111,53,7,0.5)]"
      )}
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-secondary">
        <Link
          href={`/listings/${listing.id}`}
          aria-label={`View ${listing.title}`}
          className="block size-full"
        >
          <Image
            src={listing.images[0]}
            alt={listing.title}
            fill
            sizes="(min-width: 1280px) 24vw, (min-width: 640px) 44vw, 48vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </Link>

        <ConditionBadge
          condition={listing.condition}
          className="absolute left-2.5 top-2.5 border-white/70 bg-white/95 shadow-xs backdrop-blur-sm sm:left-3 sm:top-3"
        />

        <button
          type="button"
          onClick={() => void handleWishlist()}
          disabled={busy === "wishlist"}
          aria-label={saved ? "Remove from wishlist" : "Add to wishlist"}
          aria-pressed={saved}
          className="absolute right-2.5 top-2.5 grid size-8 cursor-pointer place-items-center rounded-full border border-white/70 bg-white/95 text-foreground/70 shadow-sm backdrop-blur-sm transition-colors hover:text-brand-brown-dark disabled:cursor-wait disabled:opacity-70 sm:right-3 sm:top-3 sm:size-9"
        >
          <Heart
            aria-hidden="true"
            className={`size-4 ${saved ? "fill-brand-orange text-brand-orange" : ""}`}
            strokeWidth={2}
          />
        </button>

        <span className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 rounded-full bg-[#221812]/70 px-2 py-0.5 text-[0.65rem] font-semibold text-white backdrop-blur-sm sm:bottom-3 sm:right-3 sm:px-2.5 sm:py-1">
          <Eye aria-hidden="true" className="size-3 text-[#f29a3e]" />
          {listing.views}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-3.5 sm:p-5">
        <span className="w-fit rounded-full bg-secondary px-2.5 py-0.5 text-[0.64rem] font-bold uppercase tracking-[0.06em] text-brand-brown-dark sm:text-[0.68rem]">
          {listing.category.name}
        </span>

        <Link href={`/listings/${listing.id}`} className="mt-2.5">
          <h3 className="line-clamp-2 min-h-[2.6rem] text-sm font-extrabold leading-snug tracking-[-0.02em] text-foreground transition-colors group-hover:text-brand-brown-dark sm:min-h-[3.1rem] sm:text-[1.05rem]">
            {listing.title}
          </h3>
        </Link>

        <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-muted-foreground sm:text-sm">
          {listing.description}
        </p>

        <div className="mt-auto pt-4">
          <div className="flex items-center justify-between gap-2 border-t border-brand-border/60 pt-3">
            <p className="text-base font-extrabold tracking-[-0.02em] text-brand-brown-dark sm:text-xl">
              {formatPrice(listing.price)}
            </p>
            <span className="inline-flex min-w-0 items-center gap-1 text-[0.68rem] font-medium text-muted-foreground sm:text-xs">
              <MapPin
                aria-hidden="true"
                className="size-3 shrink-0 text-brand-orange sm:size-3.5"
              />
              <span className="truncate">{listing.location}</span>
            </span>
          </div>

          <Button
            type="button"
            variant="outline"
            onClick={() => void handleAddToCart()}
            disabled={busy === "cart"}
            className="mt-3 h-9 w-full gap-1.5 rounded-xl border-brand-border bg-white text-xs font-bold text-brand-brown-dark hover:bg-secondary sm:h-10 sm:text-sm"
          >
            <ShoppingCart aria-hidden="true" className="size-3.5 sm:size-4" />
            {inCart ? "Added to Cart" : "Add to Cart"}
          </Button>

          <Button
            asChild
            className="mt-2 h-9 w-full gap-1.5 rounded-xl bg-brand-brown-dark text-xs font-bold text-white shadow-[0_8px_18px_-12px_rgba(111,53,7,0.75)] transition-all hover:bg-[#5c2c06] focus-visible:border-brand-orange focus-visible:ring-brand-orange/30 sm:h-11 sm:gap-2 sm:text-sm"
          >
            <Link href={`/listings/${listing.id}`}>
              View Details
              <ArrowRight
                aria-hidden="true"
                className="size-3.5 transition-transform group-hover:translate-x-0.5 sm:size-4"
                strokeWidth={2.4}
              />
            </Link>
          </Button>
        </div>
      </div>
    </Card>
  );
}
