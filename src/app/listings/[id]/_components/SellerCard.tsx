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
  const isVerified = stats?.isVerified ?? seller.isVerified ?? false;

  return (
    <section
      aria-labelledby="seller-info-heading"
      className="rounded-2xl border border-brand-border/80 bg-white p-5 sm:p-6"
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
        {seller.profileImage ? (
          <Image
            src={seller.profileImage}
            alt={seller.businessName}
            width={60}
            height={60}
            className="size-[3.75rem] shrink-0 rounded-full object-cover ring-2 ring-brand-border"
          />
        ) : (
          <span
            aria-hidden="true"
            className="grid size-[3.75rem] shrink-0 place-items-center rounded-full bg-secondary text-base font-extrabold text-brand-brown-dark ring-2 ring-brand-border"
          >
            {seller.name
              .trim()
              .split(/\s+/)
              .slice(0, 2)
              .map((part) => part[0]?.toUpperCase() ?? "")
              .join("") || "S"}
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
            <span className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[0.68rem] font-bold text-emerald-700">
              <BadgeCheck aria-hidden="true" className="size-3.5" />
              Verified Seller
            </span>
          ) : (
            <span className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-secondary px-2.5 py-1 text-[0.68rem] font-bold text-muted-foreground">
              Unverified Seller
            </span>
          )}
        </div>
      </div>

      {seller.businessDescription ? (
        <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
          {seller.businessDescription}
        </p>
      ) : null}

      {stats ? (
        <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
          <div className="rounded-xl border border-brand-border/70 bg-background/60 p-3">
            <p className="inline-flex items-center gap-1 text-[0.68rem] font-bold uppercase tracking-[0.06em] text-muted-foreground">
              <Star className="size-3 text-brand-orange" />
              Rating
            </p>
            <p className="mt-1 text-sm font-extrabold text-foreground">
              {stats.averageRating !== null
                ? `${stats.averageRating} (${stats.reviewCount})`
                : "No reviews"}
            </p>
          </div>
          <div className="rounded-xl border border-brand-border/70 bg-background/60 p-3">
            <p className="inline-flex items-center gap-1 text-[0.68rem] font-bold uppercase tracking-[0.06em] text-muted-foreground">
              <PackageCheck className="size-3 text-brand-orange" />
              Completed
            </p>
            <p className="mt-1 text-sm font-extrabold text-foreground">
              {stats.completedOrders} orders
            </p>
          </div>
          <div className="col-span-2 rounded-xl border border-brand-border/70 bg-background/60 p-3 sm:col-span-1">
            <p className="inline-flex items-center gap-1 text-[0.68rem] font-bold uppercase tracking-[0.06em] text-muted-foreground">
              <ShoppingBag className="size-3 text-brand-orange" />
              Active
            </p>
            <p className="mt-1 text-sm font-extrabold text-foreground">
              {stats.activeListings} listings
            </p>
          </div>
        </div>
      ) : null}

      <ul className="mt-5 grid gap-2.5 border-t border-brand-border/70 pt-4 text-sm text-foreground/75">
        <li className="flex items-center gap-2.5">
          <MapPin aria-hidden="true" className="size-4 shrink-0 text-brand-orange" />
          {seller.location}
        </li>
        <li className="flex items-center gap-2.5">
          <CalendarDays aria-hidden="true" className="size-4 shrink-0 text-brand-orange" />
          Member since {formatDate(seller.memberSince)}
        </li>
        {stats && stats.responseRate !== null ? (
          <li className="flex items-center gap-2.5">
            <Clock aria-hidden="true" className="size-4 shrink-0 text-brand-orange" />
            {stats.responseRate}% response rate
            {stats.responseTimeHours !== null
              ? ` · replies in ~${stats.responseTimeHours}h`
              : ""}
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
            <ArrowRight className="size-4" />
          </Link>
        </Button>
      ) : null}
    </section>
  );
}
