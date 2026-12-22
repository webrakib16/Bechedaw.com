"use client";

import { useState } from "react";
import { toast } from "sonner";
import StatusBadge from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatDate, formatPrice } from "@/lib/format";
import type { Order, OrderStatus } from "@/types";

export default function SellerSalesClient({
  initialSales,
}: {
  initialSales: Order[];
}) {
  const [sales, setSales] = useState(initialSales);

  function updateStatus(orderId: string, nextStatus: OrderStatus) {
    setSales((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status: nextStatus } : o))
    );
    toast.success(`Order ${orderId} updated to ${nextStatus}.`);
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-sans text-2xl font-extrabold tracking-[-0.03em] text-foreground">
          My Sales
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Orders placed for your listings. Update shipping status after dispatch.
        </p>
      </div>

      <div className="rounded-2xl border border-brand-border/80 bg-white p-4 sm:p-6">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Order ID</TableHead>
              <TableHead>Buyer</TableHead>
              <TableHead>Item</TableHead>
              <TableHead>Amount</TableHead>
              <TableHead>Payment</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Date</TableHead>
              <TableHead className="text-right">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sales.map((order) => (
              <TableRow key={order.id}>
                <TableCell className="font-bold">{order.id}</TableCell>
                <TableCell>{order.buyerName}</TableCell>
                <TableCell className="max-w-[200px] truncate">
                  {order.listingTitle}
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
                  {order.status === "confirmed" ? (
                    <Button
                      size="sm"
                      onClick={() => updateStatus(order.id, "shipped")}
                      className="rounded-lg bg-brand-brown-dark font-bold text-white hover:bg-[#5c2c06]"
                    >
                      Mark Shipped
                    </Button>
                  ) : order.status === "shipped" ? (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => updateStatus(order.id, "delivered")}
                      className="rounded-lg border-brand-border font-bold"
                    >
                      Mark Delivered
                    </Button>
                  ) : (
                    <span className="text-xs text-muted-foreground">Completed</span>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
