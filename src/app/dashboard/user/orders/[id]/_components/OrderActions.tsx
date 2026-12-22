"use client";

import { useState } from "react";
import { CheckCircle2, Download, Star } from "lucide-react";
import { toast } from "sonner";
import StatusBadge from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import type { OrderStatus, PaymentStatus } from "@/types";

export default function OrderActions({
  orderId,
  initialStatus,
  paymentStatus,
}: {
  orderId: string;
  initialStatus: OrderStatus;
  paymentStatus: PaymentStatus;
}) {
  const [status, setStatus] = useState<OrderStatus>(initialStatus);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [reviewed, setReviewed] = useState(false);

  function markDelivered() {
    setStatus("delivered");
    toast.success(`Order ${orderId} marked as delivered!`);
  }

  function submitReview() {
    if (!comment.trim()) {
      toast.error("Please write a short comment before submitting.");
      return;
    }
    setReviewed(true);
    toast.success("Thank you! Your review has been submitted.");
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <StatusBadge status={status} />
        {status === "shipped" ? (
          <Button
            type="button"
            onClick={markDelivered}
            className="h-10 gap-2 rounded-xl bg-brand-brown-dark text-sm font-bold text-white hover:bg-[#5c2c06]"
          >
            <CheckCircle2 aria-hidden="true" className="size-4" />
            Mark as Delivered
          </Button>
        ) : null}
        {paymentStatus === "paid" ? (
          <Button
            type="button"
            variant="outline"
            onClick={() => toast.info("PDF receipt generation will connect in Part C.")}
            className="h-10 gap-2 rounded-xl border-brand-border bg-white text-sm font-bold"
          >
            <Download aria-hidden="true" className="size-4" />
            Download Receipt
          </Button>
        ) : null}
      </div>

      {status === "delivered" ? (
        <div className="rounded-2xl border border-brand-border/80 bg-background p-5">
          <h3 className="text-base font-extrabold text-foreground">
            Leave a Review
          </h3>
          {reviewed ? (
            <p className="mt-2 text-sm font-medium text-emerald-700">
              Review submitted ({rating}/5 stars). Thank you for helping the community!
            </p>
          ) : (
            <div className="mt-3 grid gap-3">
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    aria-label={`Rate ${star} stars`}
                    onClick={() => setRating(star)}
                    className="p-1"
                  >
                    <Star
                      aria-hidden="true"
                      className={`size-5 ${
                        star <= rating
                          ? "fill-brand-orange text-brand-orange"
                          : "text-muted-foreground"
                      }`}
                    />
                  </button>
                ))}
              </div>
              <textarea
                rows={3}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Share your experience with this seller and product..."
                className="w-full rounded-xl border border-brand-border bg-white px-3.5 py-2.5 text-sm focus-visible:border-brand-brown focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange/20"
              />
              <Button
                type="button"
                onClick={submitReview}
                className="h-10 w-fit rounded-xl bg-brand-brown-dark px-5 text-sm font-bold text-white hover:bg-[#5c2c06]"
              >
                Submit Review
              </Button>
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
}
