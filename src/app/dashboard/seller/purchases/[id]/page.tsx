"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  Info,
  Mail,
  MapPin,
  Package,
  User,
} from "lucide-react";
import { toast } from "sonner";
import {
  SellerErrorState,
  SellerPanelHeader,
  SellerStatusBadge,
  SellerThumb,
  sellerPanelClass,
} from "@/components/dashboard/seller/SellerUi";
import { useAuth } from "@/components/providers/AuthProvider";
import { formatDate, formatPrice } from "@/lib/format";
import { getOrderBuyerId, getSellerInfo } from "@/lib/seller";
import { cn } from "@/lib/utils";
import {
  dashboardApi,
  formatShippingAddress,
  getId,
  getOrderListingId,
  getOrderListingImage,
  getOrderListingTitle,
  type ApiOrder,
  type ApiReview,
} from "@/services/dashboardApi";
import PurchaseOrderActions from "./_components/PurchaseOrderActions";

const STEPS = ["pending", "confirmed", "shipped", "delivered"] as const;

function PurchaseDetailsSkeleton() {
  return (
    <div className="space-y-5" aria-label="Loading purchase details">
      <div className="h-5 w-40 animate-pulse rounded bg-secondary" />
      <div className={`${sellerPanelClass} h-40 animate-pulse bg-white/70`} />
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="grid gap-5">
          <div className={`${sellerPanelClass} h-60 animate-pulse bg-white/70`} />
          <div className={`${sellerPanelClass} h-44 animate-pulse bg-white/70`} />
        </div>
        <div className={`${sellerPanelClass} h-56 animate-pulse bg-white/70`} />
      </div>
    </div>
  );
}

export default function SellerPurchaseDetailsPage() {
  const params = useParams<{ id: string }>();
  const searchParams = useSearchParams();
  const id = params?.id ?? "";
  const sessionId = searchParams.get("session_id");
  const paymentResult = searchParams.get("payment");
  const { user } = useAuth();

  const [order, setOrder] = useState<ApiOrder | null>(null);
  const [existingReview, setExistingReview] = useState<ApiReview | null>(null);
  const [loading, setLoading] = useState(Boolean(id));
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (!id) return;
    let active = true;

    Promise.all([
      sessionId
        ? dashboardApi.verifyStripeSession(sessionId).catch(() => null)
        : Promise.resolve(null),
      dashboardApi.getOrderById(id),
      dashboardApi.getMyReviews().catch(() => [] as ApiReview[]),
    ])
      .then(([, orderData, reviews]) => {
        if (!active) return;
        setOrder(orderData);
        setExistingReview(
          reviews.find((review) => String(review.orderId) === id) ?? null
        );
        if (paymentResult === "failed") {
          toast.error(
            "Payment was not completed. You can retry checkout from your order."
          );
        } else if (paymentResult === "cancelled") {
          toast.error("Payment was cancelled. No charge was made.");
        }
      })
      .catch((cause) => {
        if (!active) return;
        const message =
          cause instanceof Error
            ? cause.message
            : "Could not load this purchase.";
        setError(message);
        toast.error(message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id, sessionId, paymentResult, reloadKey]);

  function retryLoad() {
    setLoading(true);
    setError(null);
    setReloadKey((key) => key + 1);
  }

  if (loading) {
    return <PurchaseDetailsSkeleton />;
  }

  if (error) {
    return (
      <div className="space-y-4">
        <Link
          href="/dashboard/seller/purchases"
          className="inline-flex items-center gap-1.5 text-xs font-extrabold text-brand-brown-dark transition-colors hover:text-brand-orange"
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
          Back to My Purchases
        </Link>
        <SellerErrorState
          title="Could not load this purchase"
          message={error}
          onRetry={retryLoad}
        />
      </div>
    );
  }

  const buyerId = order ? getOrderBuyerId(order) : "";
  const currentUserId = getId(user);
  const notOwnPurchase = Boolean(
    order && currentUserId && buyerId && buyerId !== currentUserId
  );

  if (!order || notOwnPurchase) {
    return (
      <div className="space-y-4">
        <Link
          href="/dashboard/seller/purchases"
          className="inline-flex items-center gap-1.5 text-xs font-extrabold text-brand-brown-dark transition-colors hover:text-brand-orange"
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
          Back to My Purchases
        </Link>
        <div className="rounded-2xl border border-brand-border bg-white p-8 text-center">
          <p className="text-sm font-extrabold text-foreground">
            Purchase not found
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            This order doesn&apos;t exist or isn&apos;t one of your purchases.
          </p>
          <Link
            href="/dashboard/seller/purchases"
            className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-brand-brown-dark px-4 py-2.5 text-xs font-extrabold text-white transition-colors hover:bg-[#5c2c06]"
          >
            <ArrowLeft aria-hidden="true" className="size-3.5" />
            Back to My Purchases
          </Link>
        </div>
      </div>
    );
  }

  const orderId = getId(order);
  const title = getOrderListingTitle(order);
  const listingId = getOrderListingId(order);
  const seller = getSellerInfo(order);
  const isClosed = order.status === "cancelled" || order.status === "refunded";
  const currentIndex = STEPS.indexOf(
    order.status as (typeof STEPS)[number]
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/dashboard/seller/purchases"
          className="inline-flex items-center gap-1.5 text-xs font-extrabold text-brand-brown-dark transition-colors hover:text-brand-orange"
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
          Back to My Purchases
        </Link>
        {listingId ? (
          <Link
            href={`/listings/${listingId}`}
            className="inline-flex items-center gap-1.5 rounded-full border border-brand-border bg-white px-3.5 py-1.5 text-[11px] font-extrabold text-brand-brown-dark transition-colors hover:border-brand-orange/50 hover:bg-[#fff5e8]"
          >
            <Package aria-hidden="true" className="size-3.5" />
            View Listing
          </Link>
        ) : null}
      </div>

      {/* Order header & progress */}
      <section className={`${sellerPanelClass} p-5 sm:p-6`}>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-[10px] font-extrabold uppercase tracking-[0.12em] text-muted-foreground">
              Order ID
            </p>
            <h1 className="mt-1 font-mono text-xl font-extrabold tracking-[-0.01em] text-foreground sm:text-2xl">
              #{orderId.slice(-8).toUpperCase()}
            </h1>
            <p className="mt-1 text-xs text-muted-foreground">
              Placed on {formatDate(order.createdAt)}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <SellerStatusBadge status={order.paymentStatus} />
            <SellerStatusBadge status={order.status} />
          </div>
        </div>

        {isClosed ? (
          <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50/70 p-3.5 text-xs leading-relaxed text-red-700">
            <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
            <div>
              <p className="font-extrabold capitalize">
                Order {order.status}
              </p>
              <p className="mt-0.5">
                This order was {order.status}. Delivery and review actions are
                not available.
              </p>
            </div>
          </div>
        ) : (
          <ol className="mt-6 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {STEPS.map((step, index) => {
              const done = currentIndex >= index;
              return (
                <li
                  key={step}
                  className={cn(
                    "rounded-xl border px-3 py-2.5 text-center",
                    done
                      ? "border-brand-brown-dark bg-brand-brown-dark text-white"
                      : "border-brand-border bg-secondary/50 text-muted-foreground"
                  )}
                >
                  <p className="text-[10px] font-extrabold uppercase tracking-[0.08em] opacity-75">
                    Step {index + 1}
                  </p>
                  <p className="mt-0.5 flex items-center justify-center gap-1 text-xs font-extrabold capitalize">
                    {done ? (
                      <CheckCircle2
                        aria-hidden="true"
                        className="size-3.5"
                      />
                    ) : null}
                    {step}
                  </p>
                </li>
              );
            })}
          </ol>
        )}
      </section>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start">
        <div className="grid gap-5">
          {/* Item details */}
          <section className={`${sellerPanelClass} p-5 sm:p-6`}>
            <SellerPanelHeader
              icon={Package}
              title="Item Details"
              subtitle="What you purchased in this order."
            />
            <div className="mt-4 flex flex-col gap-4 sm:flex-row">
              <SellerThumb
                src={getOrderListingImage(order)}
                alt={title}
                className="h-40 w-full rounded-2xl sm:w-44"
                icon={Package}
              />
              <div className="min-w-0 flex-1">
                <h2 className="text-lg font-extrabold leading-snug tracking-[-0.01em] text-foreground">
                  {title}
                </h2>
                <p className="mt-1.5 text-xl font-extrabold text-brand-brown-dark">
                  {formatPrice(order.amount)}
                </p>
                <div className="mt-4 grid gap-2 text-sm text-muted-foreground">
                  <p className="flex items-center gap-2">
                    <User
                      aria-hidden="true"
                      className="size-4 shrink-0 text-brand-orange"
                    />
                    Seller:{" "}
                    <span className="font-bold text-foreground">
                      {seller.name}
                    </span>
                  </p>
                  {seller.email ? (
                    <p className="flex items-center gap-2">
                      <Mail
                        aria-hidden="true"
                        className="size-4 shrink-0 text-brand-orange"
                      />
                      <span className="truncate">{seller.email}</span>
                    </p>
                  ) : null}
                </div>
              </div>
            </div>
          </section>

          {/* Shipping & order info */}
          <section className={`${sellerPanelClass} p-5 sm:p-6`}>
            <SellerPanelHeader
              icon={MapPin}
              title="Shipping & Order Info"
              subtitle="Delivery address, dates and notes for this order."
            />
            <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-[10px] font-extrabold uppercase tracking-[0.08em] text-muted-foreground">
                  Shipping Address
                </dt>
                <dd className="mt-1 flex items-start gap-2 leading-relaxed text-foreground">
                  <MapPin
                    aria-hidden="true"
                    className="mt-0.5 size-4 shrink-0 text-brand-orange"
                  />
                  <span className="font-semibold">
                    {formatShippingAddress(order.shippingAddress) || "No address provided"}
                  </span>
                </dd>
              </div>
              <div>
                <dt className="text-[10px] font-extrabold uppercase tracking-[0.08em] text-muted-foreground">
                  Placed On
                </dt>
                <dd className="mt-1 font-semibold text-foreground">
                  {formatDate(order.createdAt)}
                </dd>
                <dt className="mt-3 text-[10px] font-extrabold uppercase tracking-[0.08em] text-muted-foreground">
                  Last Updated
                </dt>
                <dd className="mt-1 font-semibold text-foreground">
                  {order.updatedAt
                    ? formatDate(order.updatedAt)
                    : formatDate(order.createdAt)}
                </dd>
              </div>
              {order.notes ? (
                <div className="sm:col-span-2">
                  <dt className="text-[10px] font-extrabold uppercase tracking-[0.08em] text-muted-foreground">
                    Order Notes
                  </dt>
                  <dd className="mt-1 whitespace-pre-wrap text-sm leading-relaxed text-foreground/85">
                    {order.notes}
                  </dd>
                </div>
              ) : null}
            </dl>
          </section>
        </div>

        <aside className="lg:sticky lg:top-24">
          <PurchaseOrderActions
            orderId={orderId}
            initialStatus={order.status}
            existingReview={existingReview}
            onStatusChange={(nextStatus) =>
              setOrder((prev) =>
                prev ? { ...prev, status: nextStatus } : prev
              )
            }
          />
        </aside>
      </div>
    </div>
  );
}
