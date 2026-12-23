"use client";

import { useEffect, useState } from "react";
import { Star } from "lucide-react";
import { toast } from "sonner";
import EmptyState from "@/components/shared/EmptyState";
import { Spinner } from "@/components/ui/spinner";
import { formatDate } from "@/lib/format";
import { dashboardApi, getId, type ApiReview } from "@/services/dashboardApi";

export default function UserReviewsPage() {
  const [reviews, setReviews] = useState<ApiReview[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dashboardApi
      .getMyReviews()
      .then(setReviews)
      .catch((error) => {
        toast.error(
          error instanceof Error ? error.message : "Could not load your reviews."
        );
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <Spinner className="size-7 text-brand-brown-dark" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-sans text-2xl font-extrabold tracking-[-0.03em] text-foreground">
          My Reviews
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Feedback you have shared for delivered orders. One review is allowed per order.
        </p>
      </div>

      {reviews.length === 0 ? (
        <EmptyState
          icon={Star}
          title="No reviews yet"
          description="Once your order is delivered, you can leave a rating and review from the order details page."
          actionLabel="View My Orders"
          actionHref="/dashboard/user/orders"
        />
      ) : (
        <div className="grid gap-4">
          {reviews.map((review) => (
            <div
              key={getId(review)}
              className="rounded-2xl border border-brand-border/80 bg-white p-5 sm:p-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-base font-extrabold text-foreground">
                    Order Review
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    Order {String(review.orderId).slice(-8).toUpperCase()} •{" "}
                    {formatDate(review.createdAt)}
                  </p>
                </div>
                <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-amber-800">
                  {"★".repeat(review.rating)} {review.rating}/5
                </span>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-foreground/80">
                {review.comment ?? review.content}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
