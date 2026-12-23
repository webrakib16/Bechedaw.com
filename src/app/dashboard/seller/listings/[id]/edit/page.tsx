"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import {
  SellerErrorState,
  SellerStatusBadge,
  sellerPanelClass,
} from "@/components/dashboard/seller/SellerUi";
import {
  dashboardApi,
  type ApiCategory,
  type ApiListing,
} from "@/services/dashboardApi";
import ListingForm from "../../_components/ListingForm";

function EditListingSkeleton() {
  return (
    <div
      aria-label="Loading listing"
      className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_19rem] lg:items-start"
    >
      <div className="grid gap-5">
        <div className={`${sellerPanelClass} h-64 animate-pulse bg-white/70`} />
        <div className={`${sellerPanelClass} h-52 animate-pulse bg-white/70`} />
        <div className={`${sellerPanelClass} h-44 animate-pulse bg-white/70`} />
      </div>
      <div className="grid gap-5">
        <div className={`${sellerPanelClass} h-80 animate-pulse bg-white/70`} />
        <div className={`${sellerPanelClass} h-56 animate-pulse bg-white/70`} />
      </div>
    </div>
  );
}

export default function EditListingPage() {
  const params = useParams<{ id: string }>();
  const id = params?.id ?? "";

  const [listing, setListing] = useState<ApiListing | null>(null);
  const [categories, setCategories] = useState<ApiCategory[]>([]);
  const [loading, setLoading] = useState(Boolean(id));
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (!id) return;
    let active = true;

    Promise.all([
      dashboardApi.getListingById(id),
      dashboardApi.getCategories(),
    ])
      .then(([listingData, categoryData]) => {
        if (!active) return;
        setListing(listingData);
        setCategories(categoryData);
      })
      .catch((cause) => {
        if (!active) return;
        const message =
          cause instanceof Error
            ? cause.message
            : "Could not load this listing.";
        setError(message);
        toast.error(message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id, reloadKey]);

  function retryLoad() {
    setLoading(true);
    setError(null);
    setReloadKey((key) => key + 1);
  }

  return (
    <div className="max-w-6xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/dashboard/seller/listings"
          className="inline-flex items-center gap-1.5 text-xs font-extrabold text-brand-brown-dark transition-colors hover:text-brand-orange"
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
          Back to My Listings
        </Link>
        {listing ? (
          <div className="flex min-w-0 items-center gap-2">
            <span className="max-w-[220px] truncate text-xs font-bold text-muted-foreground sm:max-w-sm">
              {listing.title}
            </span>
            <SellerStatusBadge status={listing.status} />
          </div>
        ) : null}
      </div>

      {loading ? (
        <EditListingSkeleton />
      ) : error ? (
        <SellerErrorState
          title="Could not load this listing"
          message={error}
          onRetry={retryLoad}
        />
      ) : !listing ? (
        <div className="rounded-2xl border border-brand-border bg-white p-8 text-center">
          <p className="text-sm font-extrabold text-foreground">
            Listing not found
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            It may have been removed or you may not have access to it.
          </p>
          <Link
            href="/dashboard/seller/listings"
            className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-brand-brown-dark px-4 py-2.5 text-xs font-extrabold text-white transition-colors hover:bg-[#5c2c06]"
          >
            <ArrowLeft aria-hidden="true" className="size-3.5" />
            Back to My Listings
          </Link>
        </div>
      ) : (
        <ListingForm categories={categories} initialListing={listing} />
      )}
    </div>
  );
}
