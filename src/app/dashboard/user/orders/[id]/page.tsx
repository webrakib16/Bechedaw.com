"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { ArrowLeft, MapPin, User } from "lucide-react";
import { toast } from "sonner";
import StatusBadge from "@/components/shared/StatusBadge";
import { Separator } from "@/components/ui/separator";
import { Spinner } from "@/components/ui/spinner";
import { formatDate, formatPrice } from "@/lib/format";
import {
  dashboardApi,
  formatShippingAddress,
  getId,
  getOrderListingImage,
  getOrderListingTitle,
  getPersonName,
  type ApiOrder,
} from "@/services/dashboardApi";
import OrderActions from "./_components/OrderActions";

const steps = ["pending", "confirmed", "shipped", "delivered"] as const;

export default function UserOrderDetailsPage() {
  const params = useParams<{ id: string }>();
  const searchParams = useSearchParams();
  const id = params?.id ?? "";
  const sessionId = searchParams.get("session_id");
  const paymentResult = searchParams.get("payment");

  const [order, setOrder] = useState<ApiOrder | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;

    async function load() {
      try {
        if (sessionId) {
          await dashboardApi.verifyStripeSession(sessionId).catch(() => null);
        }
        const fetched = await dashboardApi.getOrderById(id);
        setOrder(fetched);
        if (paymentResult === "success") {
          toast.success("Payment verified successfully. Your order is confirmed.");
        } else if (paymentResult === "failed") {
          toast.error(
            "Payment was not completed. You can retry checkout from your order."
          );
        } else if (paymentResult === "cancelled") {
          toast.error("Payment was cancelled. No charge was made.");
        }
      } catch (error) {
        toast.error(
          error instanceof Error ? error.message : "Could not load order details."
        );
      } finally {
        setLoading(false);
      }
    }

    void load();
  }, [id, sessionId, paymentResult]);

  if (loading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <Spinner className="size-7 text-brand-brown-dark" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="rounded-2xl border border-brand-border bg-white p-8 text-center">
        <p className="text-sm font-bold text-foreground">Order not found.</p>
        <Link
          href="/dashboard/user/orders"
          className="mt-3 inline-flex items-center gap-1.5 text-sm font-bold text-brand-brown-dark hover:underline"
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
          Back to My Orders
        </Link>
      </div>
    );
  }

  const orderId = getId(order);
  const currentIndex = steps.indexOf(order.status as (typeof steps)[number]);

  return (
    <div className="space-y-6">
      <Link
        href="/dashboard/user/orders"
        className="inline-flex items-center gap-1.5 text-sm font-bold text-brand-brown-dark hover:underline"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        Back to My Orders
      </Link>

      <div className="rounded-2xl border border-brand-border/80 bg-white p-5 sm:p-7">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.12em] text-muted-foreground">
              Order ID
            </p>
            <h1 className="mt-1 font-mono text-xl font-extrabold text-foreground sm:text-2xl">
              {orderId.slice(-8).toUpperCase()}
            </h1>
            <p className="mt-1 text-xs text-muted-foreground">
              Placed on {formatDate(order.createdAt)}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <StatusBadge status={order.paymentStatus} />
            <StatusBadge status={order.status} />
          </div>
        </div>

        {/* Simple order timeline */}
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {steps.map((step, index) => {
            const done = currentIndex >= index;
            return (
              <div
                key={step}
                className={`rounded-xl border px-3 py-2.5 text-center text-xs font-bold capitalize ${
                  done
                    ? "border-brand-brown-dark bg-brand-brown-dark text-white"
                    : "border-brand-border bg-secondary/50 text-muted-foreground"
                }`}
              >
                {index + 1}. {step}
              </div>
            );
          })}
        </div>

        <Separator className="my-6 bg-brand-border/70" />

        <div className="flex flex-col gap-5 sm:flex-row">
          <div className="relative h-28 w-full shrink-0 overflow-hidden rounded-xl bg-secondary sm:w-36">
            <Image
              src={getOrderListingImage(order)}
              alt={getOrderListingTitle(order)}
              fill
              sizes="144px"
              className="object-cover"
            />
          </div>
          <div className="min-w-0 flex-1 space-y-2">
            <h2 className="text-lg font-extrabold text-foreground">
              {getOrderListingTitle(order)}
            </h2>
            <p className="text-xl font-extrabold text-brand-brown-dark">
              {formatPrice(order.amount)}
            </p>
            <p className="inline-flex items-center gap-1.5 text-sm text-muted-foreground">
              <User aria-hidden="true" className="size-4 text-brand-orange" />
              Seller: {getPersonName(order.sellerId, "Seller")}
            </p>
            <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
              <MapPin aria-hidden="true" className="size-4 shrink-0 text-brand-orange" />
              {formatShippingAddress(order.shippingAddress)}
            </p>
          </div>
        </div>

        <Separator className="my-6 bg-brand-border/70" />

        <OrderActions
          orderId={orderId}
          listingTitle={getOrderListingTitle(order)}
          amount={order.amount}
          paymentStatus={order.paymentStatus}
          sellerName={getPersonName(order.sellerId, "Seller")}
          shippingAddress={formatShippingAddress(order.shippingAddress)}
          createdAt={formatDate(order.createdAt)}
          initialStatus={order.status}
          onStatusChange={(status) =>
            setOrder((prev) => (prev ? { ...prev, status } : prev))
          }
        />
      </div>
    </div>
  );
}
