"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  Eye,
  MessageSquareText,
  Package,
  RefreshCw,
  Search,
  Star,
  Trash2,
  TriangleAlert,
  X,
} from "lucide-react";
import { toast } from "sonner";
import ConfirmDialog from "@/components/dashboard/ConfirmDialog";
import {
  AdminAvatar,
  AdminErrorState,
  AdminStatCard,
  AdminThumb,
  adminInputClass,
  adminPanelClass,
} from "@/components/dashboard/admin/AdminUi";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import {
  dashboardApi,
  getId,
  type ApiListing,
  type ApiReview,
} from "@/services/dashboardApi";

type RatingFilter = "all" | "5" | "4" | "3" | "2" | "1";

const RATING_FILTERS: { value: RatingFilter; label: string }[] = [
  { value: "all", label: "All Ratings" },
  { value: "5", label: "5 Star" },
  { value: "4", label: "4 Star" },
  { value: "3", label: "3 Star" },
  { value: "2", label: "2 Star" },
  { value: "1", label: "1 Star" },
];

function reviewText(review: ApiReview) {
  return (review.comment ?? review.content ?? "").trim();
}

function reviewerName(review: ApiReview) {
  return review.reviewer?.name || "Buyer";
}

function clampRating(rating: number) {
  if (!Number.isFinite(rating)) return 0;
  return Math.max(0, Math.min(5, Math.round(rating)));
}

function StarRating({
  rating,
  className,
  starClass,
}: {
  rating: number;
  className?: string;
  starClass?: string;
}) {
  const value = clampRating(rating);
  return (
    <span
      role="img"
      aria-label={`${value} out of 5 stars`}
      className={cn("inline-flex items-center gap-0.5", className)}
    >
      {Array.from({ length: 5 }).map((_, index) => (
        <Star
          key={index}
          aria-hidden="true"
          className={cn(
            "size-3.5",
            index < value
              ? "fill-brand-orange text-brand-orange"
              : "fill-transparent text-brand-border",
            starClass
          )}
        />
      ))}
    </span>
  );
}

function ReviewsLoading() {
  return (
    <div className="space-y-5" aria-label="Loading reviews">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="h-[104px] animate-pulse rounded-2xl border border-brand-border/60 bg-white/70"
          />
        ))}
      </div>
      <div className={`${adminPanelClass} p-4 sm:p-5`}>
        <div className="flex flex-wrap gap-2">
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="h-8 w-20 animate-pulse rounded-full bg-secondary"
            />
          ))}
        </div>
        <div className="mt-5 space-y-3">
          {Array.from({ length: 5 }).map((_, index) => (
            <div key={index} className="flex items-center gap-3">
              <div className="size-10 animate-pulse rounded-full bg-secondary" />
              <div className="flex-1 space-y-2">
                <div className="h-3 w-1/4 animate-pulse rounded bg-secondary" />
                <div className="h-2.5 w-2/5 animate-pulse rounded bg-secondary" />
              </div>
              <div className="h-6 w-16 animate-pulse rounded-full bg-secondary" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState<ApiReview[]>([]);
  const [listings, setListings] = useState<ApiListing[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const [search, setSearch] = useState("");
  const [ratingFilter, setRatingFilter] = useState<RatingFilter>("all");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ApiReview | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);

  useEffect(() => {
    let active = true;

    Promise.all([
      dashboardApi.getAllReviews(),
      dashboardApi.getAdminListings(),
    ])
      .then(([reviewItems, listingItems]) => {
        if (!active) return;
        setReviews(reviewItems);
        setListings(listingItems);
        setError(null);
      })
      .catch((err) => {
        if (!active) return;
        const message =
          err instanceof Error ? err.message : "Could not load reviews.";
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

  const listingById = useMemo(() => {
    const map = new Map<string, ApiListing>();
    for (const listing of listings) {
      map.set(getId(listing), listing);
    }
    return map;
  }, [listings]);

  const listingFor = useCallback(
    (
      review: ApiReview
    ): {
      title: string;
      image?: string;
      sellerName?: string;
    } => {
      const listing = listingById.get(getId(review.listingId));
      if (listing) {
        const seller =
          listing.sellerId && typeof listing.sellerId === "object"
            ? listing.sellerId.businessName ||
              listing.sellerId.name ||
              listing.sellerId.email
            : undefined;
        return {
          title: listing.title,
          image: listing.images?.[0],
          sellerName: seller,
        };
      }
      return {
        title: review.listing?.title || "Listing unavailable",
        image: review.listing?.images?.[0],
      };
    },
    [listingById]
  );

  const stats = useMemo(() => {
    const total = reviews.length;
    const average =
      total > 0
        ? reviews.reduce((sum, review) => sum + clampRating(review.rating), 0) /
          total
        : 0;
    const fiveStar = reviews.filter(
      (review) => clampRating(review.rating) === 5
    ).length;
    const lowRatings = reviews.filter(
      (review) => clampRating(review.rating) <= 2
    ).length;
    return { total, average, fiveStar, lowRatings };
  }, [reviews]);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return reviews.filter((review) => {
      if (
        ratingFilter !== "all" &&
        clampRating(review.rating) !== Number(ratingFilter)
      ) {
        return false;
      }
      if (!query) return true;
      const listing = listingFor(review);
      const haystack = [
        reviewerName(review),
        review.reviewer?.email ?? "",
        reviewText(review),
        String(review.orderId ?? ""),
        getId(review),
        listing.title,
        listing.sellerName ?? "",
      ];
      return haystack.some((value) => value.toLowerCase().includes(query));
    });
  }, [reviews, ratingFilter, search, listingFor]);

  const selected = selectedId
    ? reviews.find((review) => getId(review) === selectedId) ?? null
    : null;

  const hasActiveFilters =
    search.trim().length > 0 || ratingFilter !== "all";

  function clearFilters() {
    setSearch("");
    setRatingFilter("all");
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    const targetId = getId(deleteTarget);
    setDeleteBusy(true);
    try {
      await dashboardApi.deleteReview(targetId);
      setReviews((prev) =>
        prev.filter((review) => getId(review) !== targetId)
      );
      if (selectedId === targetId) setSelectedId(null);
      toast.success("Review deleted successfully.");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not delete review."
      );
    } finally {
      setDeleteBusy(false);
      setDeleteTarget(null);
    }
  }

  if (loading) return <ReviewsLoading />;

  if (error) {
    return (
      <AdminErrorState
        title="Could not load reviews"
        message={error}
        onRetry={retryLoad}
      />
    );
  }

  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <AdminStatCard
          label="Total Reviews"
          value={stats.total}
          icon={MessageSquareText}
          tone="blue"
          hint="Buyer feedback on delivered orders"
        />
        <AdminStatCard
          label="Average Rating"
          value={
            stats.total > 0
              ? `${stats.average.toFixed(1)} / 5`
              : "—"
          }
          icon={Star}
          tone="amber"
          hint="Across all seller reviews"
        />
        <AdminStatCard
          label="5-Star Reviews"
          value={stats.fiveStar}
          icon={Star}
          tone="green"
          hint="Top-rated experiences"
        />
        <AdminStatCard
          label="Low Ratings"
          value={stats.lowRatings}
          icon={TriangleAlert}
          tone="red"
          hint="2 stars or below — review for abuse"
        />
      </div>

      <section className={`${adminPanelClass} overflow-hidden`}>
        <div className="flex flex-col gap-4 border-b border-brand-border/70 p-4 sm:p-5 xl:flex-row xl:items-center xl:justify-between">
          <div
            role="group"
            aria-label="Filter reviews by rating"
            className="flex flex-wrap items-center gap-1.5"
          >
            {RATING_FILTERS.map((option) => {
              const active = ratingFilter === option.value;
              const count =
                option.value === "all"
                  ? reviews.length
                  : reviews.filter(
                      (review) =>
                        clampRating(review.rating) === Number(option.value)
                    ).length;
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setRatingFilter(option.value)}
                  aria-pressed={active}
                  className={cn(
                    "cursor-pointer rounded-full border px-3 py-1.5 text-[11px] font-extrabold transition-colors",
                    active
                      ? "border-brand-brown-dark bg-brand-brown-dark text-white"
                      : "border-brand-border bg-white text-brand-brown-dark hover:border-brand-orange/50 hover:bg-[#fff5e8]"
                  )}
                >
                  {option.label}{" "}
                  <span
                    className={cn(
                      "text-[10px]",
                      active ? "text-white/70" : "text-muted-foreground"
                    )}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
            <div className="relative">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground/80"
              />
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search reviewer, comment, listing..."
                aria-label="Search reviews"
                className={cn(adminInputClass, "h-10 w-full pl-9 pr-9 sm:w-72")}
              />
              {search ? (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  aria-label="Clear review search"
                  className="absolute right-3 top-1/2 grid size-5 -translate-y-1/2 cursor-pointer place-items-center rounded-full text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                >
                  <X aria-hidden="true" className="size-3.5" />
                </button>
              ) : null}
            </div>

            <Button
              type="button"
              variant="outline"
              onClick={retryLoad}
              aria-label="Refresh reviews"
              className="h-10 w-10 shrink-0 rounded-xl border-brand-border bg-white p-0"
            >
              <RefreshCw aria-hidden="true" className="size-4" />
            </Button>
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-5 py-14 text-center">
            <span className="grid size-12 place-items-center rounded-2xl bg-secondary text-brand-brown-dark">
              <MessageSquareText aria-hidden="true" className="size-5" />
            </span>
            <p className="mt-3 text-sm font-extrabold text-foreground">
              {reviews.length === 0
                ? "No reviews submitted yet"
                : "No reviews match your filters"}
            </p>
            <p className="mt-1 max-w-xs text-xs leading-relaxed text-muted-foreground">
              {reviews.length === 0
                ? "Buyers can leave a review once an order is marked as delivered. Reviews will appear here for moderation."
                : "Try a different search term or choose another rating filter."}
            </p>
            {hasActiveFilters ? (
              <Button
                type="button"
                variant="outline"
                onClick={clearFilters}
                className="mt-4 h-9 rounded-xl border-brand-border bg-white px-4 text-xs font-bold"
              >
                Clear Filters
              </Button>
            ) : null}
          </div>
        ) : (
          <>
            <div className="hidden overflow-x-auto lg:block">
              <Table>
                <TableHeader>
                  <TableRow className="border-brand-border/60 hover:bg-transparent">
                    <TableHead className="pl-5 text-[10px] font-extrabold uppercase tracking-[0.08em] text-muted-foreground">
                      Reviewer
                    </TableHead>
                    <TableHead className="text-[10px] font-extrabold uppercase tracking-[0.08em] text-muted-foreground">
                      Listing / Order
                    </TableHead>
                    <TableHead className="text-[10px] font-extrabold uppercase tracking-[0.08em] text-muted-foreground">
                      Rating
                    </TableHead>
                    <TableHead className="text-[10px] font-extrabold uppercase tracking-[0.08em] text-muted-foreground">
                      Review
                    </TableHead>
                    <TableHead className="text-[10px] font-extrabold uppercase tracking-[0.08em] text-muted-foreground">
                      Date
                    </TableHead>
                    <TableHead className="pr-5 text-right text-[10px] font-extrabold uppercase tracking-[0.08em] text-muted-foreground">
                      Actions
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.map((review) => {
                    const id = getId(review);
                    const listing = listingFor(review);
                    const text = reviewText(review);
                    const rating = clampRating(review.rating);
                    return (
                      <TableRow
                        key={id}
                        className="border-brand-border/50 hover:bg-[#fffaf4]"
                      >
                        <TableCell className="py-3 pl-5">
                          <div className="flex min-w-[160px] items-center gap-2.5">
                            <AdminAvatar
                              src={
                                review.reviewer?.avatar ||
                                review.reviewer?.profileImage
                              }
                              name={reviewerName(review)}
                              className="size-9 text-[11px]"
                            />
                            <div className="min-w-0">
                              <p className="max-w-[150px] truncate text-[12px] font-bold text-foreground">
                                {reviewerName(review)}
                              </p>
                              <p className="max-w-[150px] truncate text-[10px] text-muted-foreground">
                                {review.reviewer?.email || "Verified buyer"}
                              </p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex max-w-[210px] items-center gap-2.5">
                            <AdminThumb
                              src={listing.image}
                              alt={listing.title}
                              className="size-10 rounded-xl"
                              icon={Package}
                            />
                            <div className="min-w-0">
                              <p className="truncate text-[11px] font-bold text-foreground">
                                {listing.title}
                              </p>
                              <p className="font-mono text-[10px] text-muted-foreground">
                                Order #{String(review.orderId ?? "").slice(-8).toUpperCase()}
                              </p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <StarRating rating={rating} />
                          <p className="mt-0.5 text-[10px] font-bold text-muted-foreground">
                            {rating}/5
                          </p>
                        </TableCell>
                        <TableCell className="max-w-[230px]">
                          <p className="line-clamp-2 text-[11px] leading-relaxed text-muted-foreground">
                            {text || "No written comment."}
                          </p>
                        </TableCell>
                        <TableCell className="whitespace-nowrap text-[11px] text-muted-foreground">
                          {formatDate(review.createdAt)}
                        </TableCell>
                        <TableCell className="pr-5 text-right">
                          <div className="inline-flex items-center justify-end gap-1.5">
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              onClick={() => setSelectedId(id)}
                              className="h-8 gap-1 rounded-lg border-brand-border px-2.5 text-[11px] font-bold"
                            >
                              <Eye
                                aria-hidden="true"
                                className="size-3.5"
                              />
                              View
                            </Button>
                            <Button
                              type="button"
                              size="icon-sm"
                              variant="outline"
                              aria-label={`Delete review by ${reviewerName(
                                review
                              )}`}
                              title="Delete review"
                              onClick={() => setDeleteTarget(review)}
                              className="size-8 rounded-lg border-red-200 text-red-600 hover:bg-red-50"
                            >
                              <Trash2
                                aria-hidden="true"
                                className="size-3.5"
                              />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>

            <div className="grid gap-3 p-4 sm:grid-cols-2 lg:hidden">
              {filtered.map((review) => {
                const id = getId(review);
                const listing = listingFor(review);
                const text = reviewText(review);
                const rating = clampRating(review.rating);
                return (
                  <article
                    key={id}
                    className="flex flex-col rounded-2xl border border-brand-border/75 bg-[#fffdfa] p-3.5"
                  >
                    <div className="flex items-start gap-2.5">
                      <AdminAvatar
                        src={
                          review.reviewer?.avatar ||
                          review.reviewer?.profileImage
                        }
                        name={reviewerName(review)}
                        className="size-10 text-[11px]"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[13px] font-extrabold text-foreground">
                          {reviewerName(review)}
                        </p>
                        <div className="mt-0.5 flex flex-wrap items-center gap-2">
                          <StarRating rating={rating} />
                          <span className="text-[10px] font-bold text-muted-foreground">
                            {rating}/5
                          </span>
                        </div>
                      </div>
                      <AdminThumb
                        src={listing.image}
                        alt={listing.title}
                        className="size-11 rounded-xl"
                        icon={Package}
                      />
                    </div>

                    <p className="mt-2.5 line-clamp-3 text-[11px] leading-relaxed text-muted-foreground">
                      {text || "No written comment."}
                    </p>

                    <div className="mt-2.5 rounded-xl bg-secondary/60 px-2.5 py-2 text-[10px]">
                      <p className="truncate font-bold text-foreground">
                        {listing.title}
                      </p>
                      <p className="mt-0.5 font-mono text-muted-foreground">
                        Order #{String(review.orderId ?? "").slice(-8).toUpperCase()}
                      </p>
                    </div>

                    <div className="mt-2.5 flex items-center justify-between gap-2 text-[10px] text-muted-foreground">
                      <span className="inline-flex items-center gap-1">
                        <CalendarDays
                          aria-hidden="true"
                          className="size-3"
                        />
                        {formatDate(review.createdAt)}
                      </span>
                      <span>{id.slice(-6).toUpperCase()}</span>
                    </div>

                    <div className="mt-3 grid grid-cols-2 gap-2 border-t border-brand-border/60 pt-3">
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => setSelectedId(id)}
                        className="h-8 gap-1.5 rounded-lg border-brand-border text-[11px] font-bold"
                      >
                        <Eye aria-hidden="true" className="size-3.5" />
                        View Details
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => setDeleteTarget(review)}
                        className="h-8 gap-1.5 rounded-lg border-red-200 text-[11px] font-extrabold text-red-600 hover:bg-red-50"
                      >
                        <Trash2 aria-hidden="true" className="size-3.5" />
                        Delete Review
                      </Button>
                    </div>
                  </article>
                );
              })}
            </div>
          </>
        )}
      </section>

      <Dialog
        open={Boolean(selected)}
        onOpenChange={(open) => {
          if (!open) setSelectedId(null);
        }}
      >
        <DialogContent className="max-h-[90vh] overflow-y-auto rounded-2xl border-brand-border bg-white sm:max-w-lg">
          {selected ? (
            <ReviewDetails
              review={selected}
              listing={listingFor(selected)}
              onDelete={() => setDeleteTarget(selected)}
              onClose={() => setSelectedId(null)}
            />
          ) : null}
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open && !deleteBusy) setDeleteTarget(null);
        }}
        title="Delete this review?"
        description={
          deleteTarget
            ? `The ${clampRating(deleteTarget.rating)}-star review by ${reviewerName(
                deleteTarget
              )} will be permanently removed from the marketplace. This cannot be undone.`
            : ""
        }
        confirmLabel={deleteBusy ? "Deleting..." : "Delete Review"}
        destructive
        onConfirm={() => void confirmDelete()}
      />
    </div>
  );
}

function ReviewDetails({
  review,
  listing,
  onDelete,
  onClose,
}: {
  review: ApiReview;
  listing: { title: string; image?: string; sellerName?: string };
  onDelete: () => void;
  onClose: () => void;
}) {
  const rating = clampRating(review.rating);
  const text = reviewText(review);

  return (
    <>
      <DialogHeader>
        <div className="flex items-start gap-3 pr-6">
          <AdminAvatar
            src={review.reviewer?.avatar || review.reviewer?.profileImage}
            name={reviewerName(review)}
            className="size-12 text-sm"
          />
          <div className="min-w-0">
            <DialogTitle className="text-lg font-extrabold tracking-[-0.02em] text-foreground">
              {reviewerName(review)}
            </DialogTitle>
            <DialogDescription className="mt-0.5 text-xs">
              {review.reviewer?.email || "Verified buyer"}
            </DialogDescription>
            <div className="mt-1.5 flex flex-wrap items-center gap-2">
              <StarRating rating={rating} />
              <span className="text-[11px] font-extrabold text-brand-brown-dark">
                {rating}/5
              </span>
              {rating <= 2 ? (
                <span className="inline-flex items-center gap-1 rounded-full border border-red-200 bg-red-50 px-2 py-0.5 text-[10px] font-extrabold text-red-700">
                  <TriangleAlert
                    aria-hidden="true"
                    className="size-3"
                  />
                  Low rating
                </span>
              ) : null}
            </div>
          </div>
        </div>
      </DialogHeader>

      <div
        className={cn(
          "rounded-2xl border p-4",
          rating <= 2
            ? "border-red-200 bg-red-50/60"
            : "border-brand-border/75 bg-[#fffdfa]"
        )}
      >
        <p className="text-sm font-semibold leading-relaxed text-foreground">
          {text ? `“${text}”` : "No written comment was provided."}
        </p>
      </div>

      <div className="flex items-start gap-3 rounded-xl border border-brand-border/75 bg-[#fffdfa] p-3">
        <AdminThumb
          src={listing.image}
          alt={listing.title}
          className="size-14 rounded-xl"
          icon={Package}
        />
        <div className="min-w-0 flex-1 text-[11px]">
          <p className="text-[10px] font-extrabold uppercase tracking-[0.08em] text-muted-foreground">
            Reviewed Listing
          </p>
          <p className="mt-1 truncate text-xs font-extrabold text-foreground">
            {listing.title}
          </p>
          {listing.sellerName ? (
            <p className="mt-0.5 truncate text-muted-foreground">
              Seller: {listing.sellerName}
            </p>
          ) : null}
          <p className="mt-0.5 font-mono text-[10px] text-muted-foreground">
            Order #{String(review.orderId ?? "").slice(-8).toUpperCase()}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2.5 text-[11px]">
        <div className="rounded-xl border border-brand-border/75 bg-[#fffdfa] p-3">
          <p className="text-[10px] font-extrabold uppercase tracking-[0.08em] text-muted-foreground">
            Submitted
          </p>
          <p className="mt-1 font-bold text-foreground">
            {formatDate(review.createdAt)}
          </p>
        </div>
        <div className="rounded-xl border border-brand-border/75 bg-[#fffdfa] p-3">
          <p className="text-[10px] font-extrabold uppercase tracking-[0.08em] text-muted-foreground">
            Review ID
          </p>
          <p className="mt-1 break-all font-mono font-bold text-foreground">
            {getId(review)}
          </p>
        </div>
      </div>

      <DialogFooter className="flex-wrap gap-2 sm:justify-between">
        <Button
          type="button"
          variant="outline"
          onClick={onDelete}
          className="h-9 gap-1.5 rounded-xl border-red-200 text-xs font-extrabold text-red-600 hover:bg-red-50"
        >
          <Trash2 aria-hidden="true" className="size-3.5" />
          Delete Review
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={onClose}
          className="h-9 rounded-xl border-brand-border text-xs font-bold"
        >
          Close
        </Button>
      </DialogFooter>
    </>
  );
}
