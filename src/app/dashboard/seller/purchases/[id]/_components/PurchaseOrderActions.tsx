"use client";

import { useState } from "react";
import {
  CheckCircle2,
  Clock,
  PackageCheck,
  Star,
  Truck,
} from "lucide-react";
import { toast } from "sonner";
import {
  SellerPanelHeader,
  sellerPanelClass,
  sellerTextareaClass,
} from "@/components/dashboard/seller/SellerUi";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/utils";
import {
  dashboardApi,
  type ApiOrder,
  type ApiReview,
} from "@/services/dashboardApi";

type PurchaseOrderActionsProps = {
  orderId: string;
  initialStatus: ApiOrder["status"];
  existingReview: ApiReview | null;
  onStatusChange?: (next: ApiOrder["status"]) => void;
};

export default function PurchaseOrderActions({
  orderId,
  initialStatus,
  existingReview,
  onStatusChange,
}: PurchaseOrderActionsProps) {
  const initialRating = existingReview?.rating ?? 5;
  const initialComment =
    existingReview?.comment ?? existingReview?.content ?? "";

  const [status, setStatus] = useState<ApiOrder["status"]>(initialStatus);
  const [rating, setRating] = useState(initialRating);
  const [comment, setComment] = useState(initialComment);
  const [reviewed, setReviewed] = useState(Boolean(existingReview));
  const [submitted, setSubmitted] = useState<{
    rating: number;
    comment: string;
  } | null>(
    existingReview
      ? { rating: initialRating, comment: initialComment }
      : null
  );
  const [busy, setBusy] = useState<"deliver" | "review" | null>(null);

  async function markDelivered() {
    setBusy("deliver");
    try {
      await dashboardApi.markOrderDelivered(orderId);
      setStatus("delivered");
      onStatusChange?.("delivered");
      toast.success("Order marked as delivered! You can now leave a review.");
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Could not mark the order as delivered."
      );
    } finally {
      setBusy(null);
    }
  }

  async function submitReview() {
    const trimmed = comment.trim();
    if (trimmed.length < 5) {
      toast.error("Please write at least 5 characters in your review.");
      return;
    }

    setBusy("review");
    try {
      await dashboardApi.createReview(orderId, rating, trimmed);
      setSubmitted({ rating, comment: trimmed });
      setReviewed(true);
      toast.success("Thank you! Your review has been submitted.");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not submit review."
      );
    } finally {
      setBusy(null);
    }
  }

  if (status === "shipped") {
    return (
      <section className={`${sellerPanelClass} p-5`}>
        <SellerPanelHeader
          icon={Truck}
          title="Delivery Confirmation"
          subtitle="The seller has marked your order as shipped."
        />
        <div className="mt-4 rounded-xl border border-brand-orange/25 bg-[#fff7ec] p-3.5 text-xs leading-relaxed text-brand-brown-dark">
          Once you receive the item, confirm delivery to complete the order and
          unlock the option to leave a review.
        </div>
        <Button
          type="button"
          disabled={busy !== null}
          onClick={() => void markDelivered()}
          className="mt-4 h-10 w-full gap-2 rounded-xl bg-brand-brown-dark text-sm font-extrabold text-white hover:bg-[#5c2c06]"
        >
          {busy === "deliver" ? (
            <Spinner className="size-4" />
          ) : (
            <PackageCheck aria-hidden="true" className="size-4" />
          )}
          {busy === "deliver" ? "Marking Delivered..." : "Mark as Delivered"}
        </Button>
      </section>
    );
  }

  if (status === "delivered") {
    const displayRating = submitted?.rating ?? rating;
    const displayComment = submitted?.comment ?? "";

    return (
      <section className={`${sellerPanelClass} p-5`}>
        <SellerPanelHeader
          icon={Star}
          title="Leave a Review"
          subtitle="Share your experience to help other buyers on Bechedaw.com."
        />

        {reviewed ? (
          <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4">
            <div className="flex items-center gap-1.5 text-xs font-extrabold text-emerald-700">
              <CheckCircle2 aria-hidden="true" className="size-4" />
              Review submitted
            </div>
            <div
              className="mt-2 flex items-center gap-0.5"
              aria-label={`Rated ${displayRating} out of 5 stars`}
            >
              {[1, 2, 3, 4, 5].map((star) => (
                <Star
                  key={star}
                  aria-hidden="true"
                  className={cn(
                    "size-4",
                    star <= displayRating
                      ? "fill-brand-orange text-brand-orange"
                      : "text-brand-border"
                  )}
                />
              ))}
            </div>
            {displayComment ? (
              <p className="mt-2 text-xs leading-relaxed text-foreground/85">
                &ldquo;{displayComment}&rdquo;
              </p>
            ) : null}
            <p className="mt-2.5 text-[11px] font-medium text-emerald-700/85">
              Thanks for helping the Bechedaw community!
            </p>
          </div>
        ) : (
          <div className="mt-4 grid gap-3.5">
            <div>
              <p className="text-xs font-extrabold text-foreground">
                Your rating
              </p>
              <div className="mt-1.5 flex items-center gap-0.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    aria-label={`Rate ${star} out of 5 stars`}
                    aria-pressed={rating === star}
                    onClick={() => setRating(star)}
                    className="cursor-pointer rounded-lg p-1 transition-transform hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange/40"
                  >
                    <Star
                      aria-hidden="true"
                      className={cn(
                        "size-6 transition-colors",
                        star <= rating
                          ? "fill-brand-orange text-brand-orange"
                          : "text-brand-border"
                      )}
                    />
                  </button>
                ))}
                <span className="ml-2 text-xs font-extrabold text-brand-brown-dark">
                  {rating}/5
                </span>
              </div>
            </div>

            <div>
              <label
                htmlFor="purchase-review-comment"
                className="block text-xs font-extrabold text-foreground"
              >
                Your review
              </label>
              <textarea
                id="purchase-review-comment"
                rows={4}
                maxLength={1000}
                value={comment}
                onChange={(event) => setComment(event.target.value)}
                placeholder="Share your experience with this seller and product..."
                className={cn(sellerTextareaClass, "mt-1.5 resize-y")}
              />
              <div className="mt-1 flex items-center justify-between text-[11px] text-muted-foreground">
                <span>Minimum 5 characters.</span>
                <span className="tabular-nums">{comment.length}/1000</span>
              </div>
            </div>

            <Button
              type="button"
              disabled={busy !== null}
              onClick={() => void submitReview()}
              className="h-10 w-full gap-2 rounded-xl bg-brand-brown-dark text-sm font-extrabold text-white hover:bg-[#5c2c06]"
            >
              {busy === "review" ? (
                <Spinner className="size-4" />
              ) : (
                <Star aria-hidden="true" className="size-4" />
              )}
              {busy === "review" ? "Submitting..." : "Submit Review"}
            </Button>
          </div>
        )}
      </section>
    );
  }

  if (status === "cancelled" || status === "refunded") {
    return (
      <section className={`${sellerPanelClass} p-5`}>
        <SellerPanelHeader
          icon={Clock}
          title="Order Closed"
          subtitle={`This order is marked as ${status}.`}
        />
        <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
          No delivery or review actions are available for a{" "}
          {status === "refunded" ? "refunded" : "cancelled"} order.
        </p>
      </section>
    );
  }

  return (
    <section className={`${sellerPanelClass} p-5`}>
      <SellerPanelHeader
        icon={Clock}
        title="Delivery Updates"
        subtitle="We'll show the next step here as your order progresses."
      />
      <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-brand-border/80 bg-[#fffdfa] p-3.5 text-xs leading-relaxed text-muted-foreground">
        <Truck
          aria-hidden="true"
          className="mt-0.5 size-4 shrink-0 text-brand-brown-dark"
        />
        <span>
          The seller hasn&apos;t shipped this order yet. Once it&apos;s marked
          as shipped, you&apos;ll be able to confirm delivery and leave a
          review here.
        </span>
      </div>
    </section>
  );
}
