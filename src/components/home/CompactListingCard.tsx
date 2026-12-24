"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Eye, Heart, ShoppingBag, ShoppingCart } from "lucide-react";
import { useCart } from "@/components/providers/CartProvider";
import { useWishlist } from "@/components/providers/WishlistProvider";
import { Card } from "@/components/ui/card";
import { formatPrice } from "@/lib/format";
import type { ListingWithDetails } from "@/types";

export default function CompactListingCard({
  listing,
}: {
  listing: ListingWithDetails;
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

  return (
    <Card className="group h-full gap-0 overflow-hidden rounded-2xl border border-brand-border/80 bg-white p-2.5 ring-0 shadow-none transition-all duration-300 hover:-translate-y-0.5 hover:border-brand-orange/40 hover:shadow-[0_18px_36px_-26px_rgba(111,53,7,0.45)]">
      <div className="relative aspect-square overflow-hidden rounded-xl bg-secondary/70">
        <Link
          href={`/listings/${listing.id}`}
          aria-label={`View ${listing.title}`}
          className="block size-full"
        >
          <Image
            src={listing.images[0]}
            alt={listing.title}
            fill
            sizes="(min-width: 1024px) 19vw, (min-width: 640px) 32vw, 48vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </Link>

        <button
          type="button"
          onClick={() => void handleWishlist()}
          disabled={busy === "wishlist"}
          aria-label={saved ? "Remove from wishlist" : "Add to wishlist"}
          aria-pressed={saved}
          className="absolute right-2 top-2 grid size-8 cursor-pointer place-items-center rounded-full border border-brand-border/70 bg-white/95 text-foreground/70 shadow-sm backdrop-blur-sm transition-colors hover:text-brand-brown-dark disabled:cursor-wait disabled:opacity-70"
        >
          <Heart
            aria-hidden="true"
            className={`size-4 ${saved ? "fill-brand-orange text-brand-orange" : ""}`}
            strokeWidth={2}
          />
        </button>
      </div>

      <div className="flex flex-1 flex-col px-1 pb-1 pt-3">
        <Link
          href={`/listings/${listing.id}`}
          className="line-clamp-1 text-sm font-extrabold tracking-[-0.015em] text-foreground transition-colors hover:text-brand-brown-dark"
        >
          {listing.title}
        </Link>

        <p className="mt-0.5 text-xs font-medium text-muted-foreground">
          {listing.category.name}
        </p>

        <p className="mt-1.5 inline-flex items-center gap-1 text-[0.72rem] font-medium text-muted-foreground">
          <Eye aria-hidden="true" className="size-3 text-brand-orange" />
          {listing.views} views
        </p>

        <div className="mt-auto flex items-center justify-between gap-2 pt-3">
          <span className="text-sm font-extrabold tracking-[-0.02em] text-brand-brown-dark sm:text-[0.95rem]">
            {formatPrice(listing.price)}
          </span>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => void handleAddToCart()}
              disabled={busy === "cart"}
              aria-label={inCart ? "In cart" : "Add to cart"}
              aria-pressed={inCart}
              className={`grid size-8 shrink-0 cursor-pointer place-items-center rounded-lg border transition-colors disabled:cursor-wait disabled:opacity-70 ${
                inCart
                  ? "border-brand-brown-dark bg-brand-brown-dark text-white"
                  : "border-brand-border bg-white text-foreground/80 hover:border-brand-brown-dark hover:bg-brand-brown-dark hover:text-white"
              }`}
            >
              <ShoppingCart aria-hidden="true" className="size-4" strokeWidth={2} />
            </button>

            <Link
              href={`/listings/${listing.id}`}
              aria-label={`Open ${listing.title} details`}
              className="grid size-8 shrink-0 place-items-center rounded-lg border border-brand-border bg-white text-foreground/80 transition-colors hover:border-brand-brown-dark hover:bg-brand-brown-dark hover:text-white"
            >
              <ShoppingBag aria-hidden="true" className="size-4" strokeWidth={2} />
            </Link>
          </div>
        </div>
      </div>
    </Card>
  );
}
