"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Package } from "lucide-react";
import { toast } from "sonner";
import EmptyState from "@/components/shared/EmptyState";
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
  getPersonName,
  type ApiOrder,
} from "@/services/dashboardApi";

export default function UserOrdersPage() {
  const [orders, setOrders] = useState<ApiOrder[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dashboardApi
      .getOrders("type=buyer&limit=50")
      .then(setOrders)
      .catch((error) => {
        toast.error(
          error instanceof Error ? error.message : "Could not load your orders."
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
          My Orders
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          View order details, track delivery status, or leave a review.
        </p>
      </div>

      {orders.length === 0 ? (
        <EmptyState
          icon={Package}
          title="No orders yet"
          description="Browse approved pre-owned listings and place your first order."
          actionLabel="Browse Listings"
          actionHref="/browse"
        />
      ) : (
        <div className="rounded-2xl border border-brand-border/80 bg-white p-4 sm:p-6">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Order ID</TableHead>
                <TableHead>Listing</TableHead>
                <TableHead>Seller</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Payment</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Date</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {orders.map((order) => {
                const orderId = getId(order);
                return (
                  <TableRow key={orderId}>
                    <TableCell className="font-mono text-xs font-bold">
                      {orderId.slice(-8).toUpperCase()}
                    </TableCell>
                    <TableCell className="max-w-[200px] truncate font-medium">
                      {getOrderListingTitle(order)}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {getPersonName(order.sellerId, "Seller")}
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
                    <TableCell className="text-right">
                      <Button
                        asChild
                        size="sm"
                        variant="outline"
                        className="rounded-lg border-brand-border font-bold"
                      >
                        <Link href={`/dashboard/user/orders/${orderId}`}>
                          View Details
                        </Link>
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
