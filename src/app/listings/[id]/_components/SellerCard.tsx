"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  CalendarDays,
  Clock,
  MapPin,
  PackageCheck,
  ShoppingBag,
  Star,
  Store,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/format";
import type { Seller, SellerStats } from "@/types";

export default function SellerCard({
  seller,
  stats,
}: {
  seller: Seller;
  stats?: SellerStats;
}) {
  const [avatarFailed, setAvatarFailed] = useState(false);
  const isVerified = Boolean(stats?.isVerified ?? seller.isVerified);
  const showAvatar = Boolean(seller.profileImage) && !avatarFailed;

  const hasRating =
    stats !== undefined &&
    stats.averageRating !== null &&
    stats.reviewCount > 0;
  const hasCompletedOrders = (stats?.completedOrders ?? 0) > 0;
  const hasActiveListings = (stats?.activeListings ?? 0) > 0;
  const hasResponseInfo = stats !== undefined && stats.responseRate !== null;
  const responseTimeLabel =
    hasResponseInfo && stats.responseTimeHours !== null
      ? stats.responseTimeHours < 1
        ? "under 1 hour"
        : `~${Math.round(stats.responseTimeHours)}h`
      : null;

  const initials =
    seller.name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? "")
      .join("") || "S";

  return (
    <section
      aria-labelledby="seller-info-heading"
      className="min-w-0 rounded-2xl border border-brand-border/80 bg-white p-5 sm:p-6"
    >
      <div className="flex items-center justify-between gap-3">
        <h2
          id="seller-info-heading"
          className="inline-flex items-center gap-2 text-sm font-extrabold uppercase tracking-[0.1em] text-muted-foreground"
        >
          <Store aria-hidden="true" className="size-4 text-brand-orange" />
          Seller Information
        </h2>
      </div>

      <div className="mt-5 flex items-center gap-4">
        {showAvatar ? (
          <Image
            src={seller.profileImage}
            alt={`${seller.businessName} profile photo`}
            width={60}
            height={60}
            onError={() => setAvatarFailed(true)}
            className="size-[3.75rem] shrink-0 rounded-full object-cover ring-2 ring-brand-border"
          />
        ) : (
          <span
            aria-hidden="true"
            className="grid size-[3.75rem] shrink-0 place-items-center rounded-full bg-secondary text-base font-extrabold text-brand-brown-dark ring-2 ring-brand-border"
          >
            {initials}
          </span>
        )}
        <div className="min-w-0">
          <p className="truncate text-base font-extrabold tracking-[-0.02em] text-foreground">
            {seller.businessName}
          </p>
          <p className="mt-0.5 truncate text-sm text-muted-foreground">
            Run by {seller.name}
          </p>
          {isVerified ? (
            <span className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[0.68rem] font-bold text-emerald-700">
              <BadgeCheck aria-hidden="true" className="size-3.5" />
              Verified Seller
            </span>
          ) : null}
        </div>
      </div>

      {seller.businessDescription ? (
        <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
          {seller.businessDescription}
        </p>
      ) : null}

      {hasRating || hasCompletedOrders || hasActiveListings ? (
        <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
          {hasRating ? (
            <div className="rounded-xl border border-brand-border/70 bg-background/60 p-3">
              <p className="inline-flex items-center gap-1 text-[0.68rem] font-bold uppercase tracking-[0.06em] text-muted-foreground">
                <Star
                  aria-hidden="true"
                  className="size-3 fill-brand-orange text-brand-orange"
                />
                Rating
              </p>
              <p className="mt-1 text-sm font-extrabold text-foreground">
                {stats.averageRating!.toFixed(1)}
                <span className="ml-1 text-xs font-semibold text-muted-foreground">
                  ({stats.reviewCount}{" "}
                  {stats.reviewCount === 1 ? "review" : "reviews"})
                </span>
              </p>
            </div>
          ) : null}
          {hasCompletedOrders ? (
            <div className="rounded-xl border border-brand-border/70 bg-background/60 p-3">
              <p className="inline-flex items-center gap-1 text-[0.68rem] font-bold uppercase tracking-[0.06em] text-muted-foreground">
                <PackageCheck
                  aria-hidden="true"
                  className="size-3 text-brand-orange"
                />
                Completed
              </p>
              <p className="mt-1 text-sm font-extrabold text-foreground">
                {stats!.completedOrders}{" "}
                {stats!.completedOrders === 1 ? "order" : "orders"}
              </p>
            </div>
          ) : null}
          {hasActiveListings ? (
            <div className="col-span-2 rounded-xl border border-brand-border/70 bg-background/60 p-3 sm:col-span-1">
              <p className="inline-flex items-center gap-1 text-[0.68rem] font-bold uppercase tracking-[0.06em] text-muted-foreground">
                <ShoppingBag
                  aria-hidden="true"
                  className="size-3 text-brand-orange"
                />
                Active Listings
              </p>
              <p className="mt-1 text-sm font-extrabold text-foreground">
                {stats!.activeListings}
              </p>
            </div>
          ) : null}
        </div>
      ) : null}

      <ul className="mt-5 grid gap-2.5 border-t border-brand-border/70 pt-4 text-sm text-foreground/75">
        {seller.location ? (
          <li className="flex items-center gap-2.5">
            <MapPin
              aria-hidden="true"
              className="size-4 shrink-0 text-brand-orange"
            />
            <span>{seller.location}</span>
          </li>
        ) : null}
        <li className="flex items-center gap-2.5">
          <CalendarDays
            aria-hidden="true"
            className="size-4 shrink-0 text-brand-orange"
          />
          <span>Member since {formatDate(seller.memberSince)}</span>
        </li>
        {hasResponseInfo ? (
          <li className="flex items-center gap-2.5">
            <Clock
              aria-hidden="true"
              className="size-4 shrink-0 text-brand-orange"
            />
            <span>
              {stats!.responseRate}% response rate
              {responseTimeLabel ? ` · replies in ${responseTimeLabel}` : ""}
            </span>
          </li>
        ) : null}
      </ul>

      {seller.id ? (
        <Button
          asChild
          variant="outline"
          className="mt-5 h-10 w-full gap-2 rounded-xl border-brand-border bg-white text-xs font-bold text-brand-brown-dark hover:bg-secondary sm:text-sm"
        >
          <Link href={`/sellers/${seller.id}`}>
            View Seller Profile
            <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        </Button>
      ) : null}
    </section>
  );
}
