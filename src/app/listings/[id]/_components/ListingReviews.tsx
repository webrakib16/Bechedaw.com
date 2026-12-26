"use client";

import { useState, type FormEvent } from "react";
import {
  BadgeCheck,
  MessageSquareText,
  Send,
  Star,
  Store,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ApiError } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import { submitProductReview } from "@/services/apiProvider";
import type {
  ListingInsights,
  ListingReviewItem,
  ReviewEligibility,
} from "@/types";

function StarRow({
  value,
  size = "sm",
}: {
  value: number;
  size?: "sm" | "md";
}) {
  const rounded = Math.round(value);
  return (
    <span
      className="inline-flex items-center gap-0.5"
      role="img"
      aria-label={`${value} out of 5 stars`}
    >
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          aria-hidden="true"
          className={cn(
            size === "md" ? "size-4" : "size-3.5",
            star <= rounded
              ? "fill-brand-orange text-brand-orange"
              : "text-brand-border"
          )}
        />
      ))}
    </span>
  );
}

function initialsOf(name?: string) {
  const parts = (name ?? "").trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "B";
  return parts
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

function ReviewEntry({ review }: { review: ListingReviewItem }) {
  return (
    <li className="rounded-xl border border-brand-border/70 bg-background/50 p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <span
            aria-hidden="true"
            className="grid size-9 shrink-0 place-items-center rounded-full bg-secondary text-xs font-extrabold text-brand-brown-dark"
          >
            {initialsOf(review.reviewerName)}
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-foreground">
              {review.reviewerName}
            </p>
            <div className="mt-0.5 flex flex-wrap items-center gap-2">
              <StarRow value={review.rating} />
              {review.verifiedPurchase ? (
                <span className="inline-flex items-center gap-1 text-[0.68rem] font-bold text-emerald-700">
                  <BadgeCheck aria-hidden="true" className="size-3" />
                  Verified Purchase
                </span>
              ) : null}
            </div>
          </div>
        </div>
        <time
          dateTime={review.createdAt}
          className="shrink-0 text-xs text-muted-foreground"
        >
          {formatDate(review.createdAt)}
        </time>
      </div>
      {review.comment ? (
        <p className="mt-2.5 text-sm leading-relaxed text-foreground/85">
          {review.comment}
        </p>
      ) : null}
    </li>
  );
}

function EligibilityNote({
  eligibility,
}: {
  eligibility: ReviewEligibility;
}) {
  let message = "";
  if (eligibility.reason === "not-delivered") {
    message =
      "Reviews open once your order is marked as delivered. If you have already received this item, contact the seller or support.";
  } else if (eligibility.reason === "not-paid") {
    message =
      "Reviews are available after your order is paid and delivered.";
  } else if (eligibility.reason === "own-listing") {
    message = "You cannot review a listing you sell yourself.";
  } else if (eligibility.reason === "already-reviewed") {
    message =
      "You have already reviewed this purchase. Thank you for sharing your experience.";
  } else {
    message =
      "Only verified buyers can review this product. Reviews unlock after a delivered, paid order.";
  }

  return (
    <p className="mt-4 rounded-xl bg-secondary/60 px-3.5 py-2.5 text-xs leading-relaxed text-muted-foreground">
      {message}
    </p>
  );
}

export default function ListingReviews({
  insights,
  loading,
  onReviewSubmitted,
}: {
  insights: ListingInsights | null;
  loading: boolean;
  onReviewSubmitted: () => void | Promise<void>;
}) {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const eligibility = insights?.reviewEligibility;
  const reviewSummary = insights?.reviewSummary;
  const productReviews = insights?.reviews ?? [];
  const sellerFeedback = insights?.sellerFeedback;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!eligibility?.eligible || !eligibility.orderId) {
      toast.error("You are not eligible to review this purchase.");
      return;
    }
    if (rating < 1 || rating > 5) {
      toast.error("Please select a star rating first.");
      return;
    }
    const trimmed = comment.trim();
    if (trimmed.length < 5) {
      toast.error("Please write at least 5 characters in your review.");
      return;
    }

    setSubmitting(true);
    try {
      await submitProductReview({
        orderId: eligibility.orderId,
        rating,
        comment: trimmed,
      });
      setSubmitted(true);
      setRating(0);
      setComment("");
      toast.success("Your verified review has been posted.");
      await onReviewSubmitted();
    } catch (error) {
      const message =
        error instanceof ApiError
          ? error.message
          : "Could not submit your review. Please try again.";
      toast.error(message);
      if (error instanceof ApiError && error.status === 409) {
        setSubmitted(true);
        await onReviewSubmitted();
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section
      aria-labelledby="reviews-heading"
      className="min-w-0 rounded-2xl border border-brand-border/80 bg-white p-5 sm:p-6"
    >
      <h2
        id="reviews-heading"
        className="inline-flex items-center gap-2 text-sm font-extrabold uppercase tracking-[0.1em] text-muted-foreground"
      >
        <MessageSquareText
          aria-hidden="true"
          className="size-4 text-brand-orange"
        />
        Product Reviews &amp; Seller Feedback
      </h2>

      {loading ? (
        <div className="mt-4 grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
          <div className="grid gap-3">
            <div className="h-14 animate-pulse rounded-xl bg-secondary/70" />
            <div className="h-24 animate-pulse rounded-xl bg-secondary/70" />
          </div>
          <div className="h-36 animate-pulse rounded-xl bg-secondary/70" />
        </div>
      ) : !insights ? (
        <p className="mt-4 rounded-xl bg-secondary/60 px-3.5 py-2.5 text-sm text-muted-foreground">
          Reviews are unavailable right now. Refresh the page to try again.
        </p>
      ) : (
        <div className="mt-4 grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
          {/* Product reviews for this listing only */}
          <div className="min-w-0 rounded-2xl border border-brand-border/70 bg-background/30 p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="text-base font-extrabold tracking-[-0.02em] text-foreground">
                Product Reviews
              </h3>
              {reviewSummary && reviewSummary.reviewCount > 0 ? (
                <div className="flex items-center gap-2">
                  <span className="text-lg font-extrabold text-brand-brown-dark">
                    {reviewSummary.averageRating?.toFixed(1)}
                  </span>
                  <StarRow value={reviewSummary.averageRating ?? 0} size="md" />
                  <span className="text-xs text-muted-foreground">
                    ({reviewSummary.reviewCount}{" "}
                    {reviewSummary.reviewCount === 1 ? "review" : "reviews"})
                  </span>
                </div>
              ) : null}
            </div>

            {productReviews.length === 0 ? (
              <p className="mt-3 rounded-xl bg-secondary/60 px-3.5 py-2.5 text-sm text-muted-foreground">
                No product reviews for this listing yet.
              </p>
            ) : (
              <ul className="mt-3 grid grid-cols-1 gap-3">
                {productReviews.map((review) => (
                  <ReviewEntry key={review.id} review={review} />
                ))}
              </ul>
            )}
            {reviewSummary &&
            reviewSummary.reviewCount > productReviews.length &&
            productReviews.length > 0 ? (
              <p className="mt-2 text-xs text-muted-foreground">
                Showing the {productReviews.length} most recent of{" "}
                {reviewSummary.reviewCount} verified reviews.
              </p>
            ) : null}

            {/* Review eligibility / submission */}
            {submitted || eligibility?.alreadyReviewed ? (
              <p className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50/80 px-3.5 py-2.5 text-xs font-semibold text-emerald-800">
                You have reviewed this purchase. Thank you for sharing your
                experience.
              </p>
            ) : eligibility?.eligible && eligibility.orderId ? (
              <form
                onSubmit={handleSubmit}
                className="mt-4 rounded-xl border border-brand-orange/30 bg-[#fffaf3] p-3.5 sm:p-4"
              >
                <h4 className="text-sm font-extrabold text-foreground">
                  Write a Review
                </h4>
                <p className="mt-1 text-xs text-muted-foreground">
                  You purchased this item and received a delivered, paid order.
                  Share your experience with other buyers.
                </p>

                <div className="mt-3">
                  <p className="text-xs font-bold text-foreground">
                    Your rating
                  </p>
                  <div
                    className="mt-1.5 flex items-center gap-1"
                    role="group"
                    aria-label="Select a star rating"
                  >
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRating(star)}
                        aria-label={`${star} star${star === 1 ? "" : "s"}`}
                        aria-pressed={rating === star}
                        className="cursor-pointer rounded-md p-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange"
                      >
                        <Star
                          aria-hidden="true"
                          className={cn(
                            "size-6 transition-colors",
                            star <= rating
                              ? "fill-brand-orange text-brand-orange"
                              : "text-brand-border hover:text-brand-orange/70"
                          )}
                        />
                      </button>
                    ))}
                    <span className="ml-1 text-xs text-muted-foreground">
                      {rating > 0 ? `${rating} / 5` : "Choose a rating"}
                    </span>
                  </div>
                </div>

                <div className="mt-3">
                  <label
                    htmlFor="listing-review-comment"
                    className="text-xs font-bold text-foreground"
                  >
                    Your review
                  </label>
                  <textarea
                    id="listing-review-comment"
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    rows={3}
                    maxLength={1000}
                    placeholder="Describe the item condition, packaging and handover experience..."
                    className="mt-1.5 w-full resize-y rounded-xl border border-brand-border bg-white px-3 py-2.5 text-sm outline-none focus:border-brand-orange focus-visible:ring-2 focus-visible:ring-brand-orange/20"
                  />
                </div>

                <Button
                  type="submit"
                  disabled={submitting}
                  className="mt-3 h-10 gap-1.5 rounded-xl bg-brand-brown-dark px-5 text-sm font-bold text-white hover:bg-[#5c2c06]"
                >
                  <Send aria-hidden="true" className="size-4" />
                  {submitting ? "Posting..." : "Post Review"}
                </Button>
              </form>
            ) : eligibility ? (
              <EligibilityNote eligibility={eligibility} />
            ) : null}
          </div>

          {/* Seller reputation, separate from product reviews */}
          <aside className="min-w-0 rounded-2xl border border-brand-border/70 bg-background/30 p-4 sm:p-5">
            <h3 className="inline-flex items-center gap-2 text-base font-extrabold tracking-[-0.02em] text-foreground">
              <Store aria-hidden="true" className="size-4 text-brand-orange" />
              Seller Feedback
            </h3>
            <p className="mt-1 text-xs text-muted-foreground">
              This seller&apos;s reputation across all sales — separate from
              this product&apos;s reviews.
            </p>

            {sellerFeedback &&
            sellerFeedback.reviewCount > 0 &&
            sellerFeedback.averageRating !== null ? (
              <>
                <div className="mt-3 flex items-center gap-2.5 rounded-xl border border-brand-border/70 bg-white p-3">
                  <span className="text-2xl font-extrabold tracking-[-0.03em] text-brand-brown-dark">
                    {sellerFeedback.averageRating.toFixed(1)}
                  </span>
                  <div>
                    <StarRow value={sellerFeedback.averageRating} size="md" />
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {sellerFeedback.reviewCount} verified seller{" "}
                      {sellerFeedback.reviewCount === 1
                        ? "review"
                        : "reviews"}
                    </p>
                  </div>
                </div>

                {sellerFeedback.reviews.length > 0 ? (
                  <ul className="mt-3 grid grid-cols-1 gap-2.5">
                    {sellerFeedback.reviews.map((review) => (
                      <li
                        key={review.id}
                        className="min-w-0 rounded-xl border border-brand-border/60 bg-white p-3"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <p className="truncate text-xs font-bold text-foreground">
                            {review.reviewerName}
                          </p>
                          <StarRow value={review.rating} />
                        </div>
                        {review.listingTitle ? (
                          <p className="mt-0.5 truncate text-[0.7rem] text-muted-foreground">
                            Purchased: {review.listingTitle}
                          </p>
                        ) : null}
                        {review.comment ? (
                          <p className="mt-1.5 line-clamp-3 text-xs leading-relaxed text-foreground/75">
                            {review.comment}
                          </p>
                        ) : null}
                      </li>
                    ))}
                  </ul>
                ) : null}
              </>
            ) : (
              <p className="mt-3 rounded-xl bg-secondary/60 px-3.5 py-2.5 text-sm text-muted-foreground">
                No seller feedback yet. Feedback appears after verified buyers
                review their delivered orders.
              </p>
            )}
          </aside>
        </div>
      )}
    </section>
  );
}
