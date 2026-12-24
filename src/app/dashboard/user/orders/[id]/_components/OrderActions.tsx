"use client";

import { useState } from "react";
import { CheckCircle2, CreditCard, Download, Star } from "lucide-react";
import { toast } from "sonner";
import StatusBadge from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { ApiError, apiFetch } from "@/lib/api";
import { dashboardApi, type ApiOrder } from "@/services/dashboardApi";

export default function OrderActions({
  orderId,
  listingTitle,
  amount,
  paymentStatus,
  sellerName,
  shippingAddress,
  createdAt,
  initialStatus,
  onStatusChange,
}: {
  orderId: string;
  listingTitle: string;
  amount: number;
  paymentStatus: ApiOrder["paymentStatus"];
  sellerName: string;
  shippingAddress: string;
  createdAt: string;
  initialStatus: ApiOrder["status"];
  onStatusChange?: (next: ApiOrder["status"]) => void;
}) {
  const [status, setStatus] = useState<ApiOrder["status"]>(initialStatus);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [reviewed, setReviewed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [paying, setPaying] = useState(false);

  const isPaid = paymentStatus === "paid" || paymentStatus === "completed";
  const canRetryPayment =
    !isPaid && status !== "cancelled" && status !== "refunded";

  async function retryPayment() {
    setPaying(true);
    try {
      const response = await apiFetch<{ url?: string; sessionId?: string }>(
        "/payments/checkout-session",
        {
          method: "POST",
          body: { orderId },
        }
      );
      if (response.data.url) {
        window.location.href = response.data.url;
        return;
      }
      toast.error("Could not start checkout. Please try again.");
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        toast.error("Your session expired. Please log in again.");
      } else {
        toast.error(
          error instanceof Error
            ? error.message
            : "Could not start Stripe checkout."
        );
      }
    } finally {
      setPaying(false);
    }
  }

  function handleDownloadReceipt() {
    const receiptText = [
      "Bechedaw.com — Payment Receipt",
      "--------------------------------",
      `Order ID: ${orderId.slice(-8).toUpperCase()} (${orderId})`,
      `Date: ${createdAt}`,
      `Item: ${listingTitle}`,
      `Seller: ${sellerName}`,
      `Amount Paid: BDT ${amount.toLocaleString("en-US")}`,
      `Payment Status: ${paymentStatus.toUpperCase()}`,
      `Order Status: ${status.toUpperCase()}`,
      `Shipping Address: ${shippingAddress}`,
      "--------------------------------",
      "Thank you for shopping on Bechedaw.com!",
    ].join("\n");

    const blob = new Blob([receiptText], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `bechedaw-receipt-${orderId.slice(-8).toUpperCase()}.txt`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    toast.success("Receipt downloaded.");
  }

  async function markDelivered() {
    setBusy(true);
    try {
      await dashboardApi.markOrderDelivered(orderId);
      setStatus("delivered");
      onStatusChange?.("delivered");
      toast.success("Order marked as delivered!");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not update order status."
      );
    } finally {
      setBusy(false);
    }
  }

  async function submitReview() {
    if (!comment.trim()) {
      toast.error("Please write a short comment before submitting.");
      return;
    }
    setBusy(true);
    try {
      await dashboardApi.createReview(orderId, rating, comment.trim());
      setReviewed(true);
      toast.success("Thank you! Your review has been submitted.");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not submit review."
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <StatusBadge status={status} />
        {canRetryPayment ? (
          <Button
            type="button"
            disabled={paying}
            onClick={() => void retryPayment()}
            className="h-10 gap-2 rounded-xl bg-brand-brown-dark text-sm font-bold text-white hover:bg-[#5c2c06]"
          >
            {paying ? (
              <Spinner className="size-4" />
            ) : (
              <CreditCard aria-hidden="true" className="size-4" />
            )}
            Pay Now with Stripe
          </Button>
        ) : null}
        {isPaid ? (
          <Button
            type="button"
            variant="outline"
            onClick={handleDownloadReceipt}
            className="h-10 gap-2 rounded-xl border-brand-border bg-white text-sm font-bold text-brand-brown-dark hover:bg-secondary"
          >
            <Download aria-hidden="true" className="size-4" />
            Download Receipt
          </Button>
        ) : null}
        {status === "shipped" ? (
          <Button
            type="button"
            disabled={busy}
            onClick={() => void markDelivered()}
            className="h-10 gap-2 rounded-xl bg-brand-brown-dark text-sm font-bold text-white hover:bg-[#5c2c06]"
          >
            {busy ? (
              <Spinner className="size-4" />
            ) : (
              <CheckCircle2 aria-hidden="true" className="size-4" />
            )}
            Mark as Delivered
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
                    className="cursor-pointer p-1"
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
                disabled={busy}
                onClick={() => void submitReview()}
                className="h-10 w-fit gap-2 rounded-xl bg-brand-brown-dark px-5 text-sm font-bold text-white hover:bg-[#5c2c06]"
              >
                {busy ? <Spinner className="size-4" /> : null}
                Submit Review
              </Button>
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
}
