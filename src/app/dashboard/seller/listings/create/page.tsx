"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Clock } from "lucide-react";
import { toast } from "sonner";
import {
  SellerErrorState,
  sellerPanelClass,
} from "@/components/dashboard/seller/SellerUi";
import { dashboardApi, type ApiCategory } from "@/services/dashboardApi";
import ListingForm from "../_components/ListingForm";

function CreateListingSkeleton() {
  return (
    <div
      aria-label="Loading listing form"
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

export default function CreateListingPage() {
  const [categories, setCategories] = useState<ApiCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;

    dashboardApi
      .getCategories()
      .then((data) => {
        if (active) setCategories(data);
      })
      .catch((cause) => {
        if (!active) return;
        const message =
          cause instanceof Error
            ? cause.message
            : "Could not load categories.";
        setError(message);
        toast.error(message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [reloadKey]);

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
        <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-[11px] font-extrabold text-amber-800">
          <Clock aria-hidden="true" className="size-3.5" />
          Saved as Pending for review
        </span>
      </div>

      {loading ? (
        <CreateListingSkeleton />
      ) : error ? (
        <SellerErrorState
          title="Could not load categories"
          message={error}
          onRetry={retryLoad}
        />
      ) : categories.length === 0 ? (
        <SellerErrorState
          title="No categories available"
          message="No active categories were found. Please try again in a moment or contact support if this keeps happening."
          onRetry={retryLoad}
        />
      ) : (
        <ListingForm categories={categories} />
      )}
    </div>
  );
}
