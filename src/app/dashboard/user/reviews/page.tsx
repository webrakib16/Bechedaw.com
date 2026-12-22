import { Star } from "lucide-react";
import EmptyState from "@/components/shared/EmptyState";
import { formatDate } from "@/lib/format";
import { getMockReviews } from "@/services/dashboard.service";

export default function UserReviewsPage() {
  const myReviews = getMockReviews().filter((r) => r.reviewerId === "usr-rafiq");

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

      {myReviews.length === 0 ? (
        <EmptyState
          icon={Star}
          title="No reviews yet"
          description="Once your order is delivered, you can leave a rating and review from the order details page."
          actionLabel="View My Orders"
          actionHref="/dashboard/user/orders"
        />
      ) : (
        <div className="grid gap-4">
          {myReviews.map((review) => (
            <div
              key={review.id}
              className="rounded-2xl border border-brand-border/80 bg-white p-5 sm:p-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-base font-extrabold text-foreground">
                    {review.listingTitle}
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    Order {review.orderId} • Seller: {review.sellerName} •{" "}
                    {formatDate(review.createdAt)}
                  </p>
                </div>
                <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-amber-800">
                  {"★".repeat(review.rating)} {review.rating}/5
                </span>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-foreground/80">
                {review.comment}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
