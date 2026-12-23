"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Heart, Package, Star, Wallet } from "lucide-react";
import { toast } from "sonner";
import StatCard from "@/components/dashboard/StatCard";
import { useAuth } from "@/components/providers/AuthProvider";
import StatusBadge from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatDate, formatPrice } from "@/lib/format";
import {
  dashboardApi,
  getId,
  getOrderListingTitle,
  type UserAnalytics,
} from "@/services/dashboardApi";

export default function UserDashboardPage() {
  const { user } = useAuth();
  const [data, setData] = useState<UserAnalytics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dashboardApi
      .getUserAnalytics()
      .then(setData)
      .catch((error) => {
        toast.error(
          error instanceof Error ? error.message : "Could not load dashboard stats."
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

  const overview = data?.overview ?? {
    totalOrders: 0,
    totalAmountSpent: 0,
    wishlistCount: 0,
  };
  const recentOrders = data?.recentOrders ?? [];
  const recentReviews = data?.recentReviews ?? [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-sans text-2xl font-extrabold tracking-[-0.03em] text-foreground sm:text-3xl">
            Welcome back, {user?.name ?? "Buyer"}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Track your orders, reviews, and wishlist in one place.
          </p>
        </div>
        <Button
          asChild
          className="h-10 rounded-xl bg-brand-brown-dark px-4 text-sm font-bold text-white hover:bg-[#5c2c06]"
        >
          <Link href="/browse">Browse Listings</Link>
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total Orders" value={overview.totalOrders} icon={Package} />
        <StatCard
          label="Total Spent"
          value={formatPrice(overview.totalAmountSpent)}
          hint="Paid orders"
          icon={Wallet}
        />
        <StatCard
          label="Wishlist"
          value={overview.wishlistCount}
          hint="Saved items"
          icon={Heart}
        />
        <StatCard label="Recent Reviews" value={recentReviews.length} icon={Star} />
      </div>

      <section className="rounded-2xl border border-brand-border/80 bg-white p-5 sm:p-6">
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="text-lg font-extrabold text-foreground">Recent Orders</h2>
          <Link
            href="/dashboard/user/orders"
            className="inline-flex items-center gap-1 text-xs font-bold text-brand-brown-dark hover:underline"
          >
            View all
            <ArrowRight aria-hidden="true" className="size-3.5" />
          </Link>
        </div>

        {recentOrders.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-foreground">
            You haven&apos;t placed any orders yet.
          </p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Order ID</TableHead>
                <TableHead>Item</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Payment</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {recentOrders.map((order) => {
                const orderId = getId(order);
                return (
                  <TableRow key={orderId}>
                    <TableCell className="font-mono text-xs font-bold">
                      <Link
                        href={`/dashboard/user/orders/${orderId}`}
                        className="text-brand-brown-dark hover:underline"
                      >
                        {orderId.slice(-8).toUpperCase()}
                      </Link>
                    </TableCell>
                    <TableCell className="max-w-[220px] truncate">
                      {getOrderListingTitle(order)}
                    </TableCell>
                    <TableCell className="font-bold">
                      {formatPrice(order.amount)}
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={order.paymentStatus} />
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={order.status} />
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {formatDate(order.createdAt)}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        )}
      </section>

      <section className="rounded-2xl border border-brand-border/80 bg-white p-5 sm:p-6">
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="text-lg font-extrabold text-foreground">Recent Reviews</h2>
          <Link
            href="/dashboard/user/reviews"
            className="inline-flex items-center gap-1 text-xs font-bold text-brand-brown-dark hover:underline"
          >
            View all
            <ArrowRight aria-hidden="true" className="size-3.5" />
          </Link>
        </div>

        {recentReviews.length === 0 ? (
          <p className="py-6 text-center text-sm text-muted-foreground">
            No reviews submitted yet.
          </p>
        ) : (
          <div className="grid gap-3">
            {recentReviews.map((review) => (
              <div
                key={getId(review)}
                className="rounded-xl border border-brand-border/70 bg-background p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-bold text-foreground">
                    {review.listing?.title ?? "Order Review"}
                  </p>
                  <span className="text-xs font-bold text-brand-orange">
                    {"★".repeat(review.rating)} ({review.rating}/5)
                  </span>
                </div>
                <p className="mt-1.5 text-sm text-muted-foreground">
                  {review.comment ?? review.content}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
