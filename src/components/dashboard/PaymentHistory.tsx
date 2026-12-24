"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { CreditCard, Receipt, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/components/providers/AuthProvider";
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
import { cn } from "@/lib/utils";
import {
  dashboardApi,
  getId,
  getPersonName,
  type ApiPayment,
} from "@/services/dashboardApi";

type PaymentHistoryProps = {
  role: "user" | "seller";
};

function paymentId(payment: ApiPayment) {
  return getId(payment);
}

function isSuccessful(status: string) {
  return status === "paid" || status === "completed";
}

function personId(value: ApiPayment["buyerId"]): string {
  if (!value) return "";
  if (typeof value === "string") return value;
  return getId(value as { _id?: string; id?: string });
}

export default function PaymentHistory({ role }: PaymentHistoryProps) {
  const { user } = useAuth();
  const currentUserId = user?.id ?? "";

  const [payments, setPayments] = useState<ApiPayment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;

    dashboardApi
      .getPayments()
      .then((items) => {
        if (active) setPayments(items);
      })
      .catch((cause) => {
        if (!active) return;
        const message =
          cause instanceof Error
            ? cause.message
            : "Could not load your payment history.";
        setError(message);
        toast.error(message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [reloadKey]);

  const stats = useMemo(() => {
    const successful = payments.filter((payment) => isSuccessful(payment.status));
    const pending = payments.filter((payment) => payment.status === "pending");
    const totalAmount = successful.reduce(
      (sum, payment) => sum + (Number(payment.amount) || 0),
      0
    );
    return {
      total: payments.length,
      successful: successful.length,
      pending: pending.length,
      totalAmount,
    };
  }, [payments]);

  function reload() {
    setLoading(true);
    setError(null);
    setReloadKey((key) => key + 1);
  }

  function orderHref(payment: ApiPayment) {
    const orderId = payment.orderId;
    const isSale = role === "seller" && personId(payment.buyerId) !== currentUserId;

    if (role === "user") {
      return `/dashboard/user/orders/${orderId}`;
    }
    return isSale
      ? `/dashboard/seller/sales`
      : `/dashboard/seller/purchases/${orderId}`;
  }

  function paymentRoleLabel(payment: ApiPayment) {
    if (role !== "seller") return "Purchase";
    return personId(payment.buyerId) === currentUserId ? "Purchase" : "Sale";
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="font-sans text-2xl font-extrabold tracking-[-0.03em] text-foreground">
            Payment History
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {role === "seller"
              ? "Track payments received for your sales and payments you made as a buyer."
              : "Every Stripe payment linked to your account with its transaction ID and status."}
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          onClick={reload}
          disabled={loading}
          className="h-10 gap-2 rounded-xl border-brand-border bg-white text-xs font-extrabold text-brand-brown-dark hover:bg-secondary"
        >
          <RefreshCw aria-hidden="true" className={cn("size-4", loading && "animate-spin")} />
          Refresh
        </Button>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border border-brand-border/80 bg-white p-4">
          <p className="text-xs font-bold uppercase tracking-[0.08em] text-muted-foreground">
            Total Payments
          </p>
          <p className="mt-1 text-2xl font-extrabold text-foreground">{stats.total}</p>
        </div>
        <div className="rounded-2xl border border-brand-border/80 bg-white p-4">
          <p className="text-xs font-bold uppercase tracking-[0.08em] text-muted-foreground">
            Successful
          </p>
          <p className="mt-1 text-2xl font-extrabold text-emerald-700">
            {stats.successful}
          </p>
        </div>
        <div className="rounded-2xl border border-brand-border/80 bg-white p-4">
          <p className="text-xs font-bold uppercase tracking-[0.08em] text-muted-foreground">
            {role === "seller" ? "Paid / Received Volume" : "Total Paid"}
          </p>
          <p className="mt-1 text-2xl font-extrabold text-brand-brown-dark">
            {formatPrice(stats.totalAmount)}
          </p>
        </div>
      </div>

      {loading ? (
        <div className="flex min-h-[30vh] flex-col items-center justify-center gap-3 rounded-2xl border border-brand-border/80 bg-white">
          <Spinner className="size-7 text-brand-brown-dark" />
          <p className="text-sm font-medium text-muted-foreground">
            Loading payment history...
          </p>
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-red-200 bg-red-50/60 p-8 text-center">
          <p className="text-sm font-extrabold text-red-700">
            Could not load payment history
          </p>
          <p className="mt-1 text-xs text-red-600">{error}</p>
          <Button
            type="button"
            onClick={reload}
            className="mt-4 h-10 rounded-xl bg-brand-brown-dark px-5 text-xs font-extrabold text-white hover:bg-[#5c2c06]"
          >
            Try Again
          </Button>
        </div>
      ) : payments.length === 0 ? (
        <EmptyState
          icon={CreditCard}
          title="No payments yet"
          description={
            role === "seller"
              ? "Payments for your sales and purchases will appear here once buyers check out."
              : "Once you pay for an order through Stripe, the transaction will appear here."
          }
          actionLabel="Browse Listings"
          actionHref="/browse"
        />
      ) : (
        <div className="rounded-2xl border border-brand-border/80 bg-white p-4 sm:p-6">
          <div className="mb-4 flex items-center gap-2 text-sm font-extrabold text-foreground">
            <Receipt aria-hidden="true" className="size-4 text-brand-orange" />
            {payments.length} {payments.length === 1 ? "transaction" : "transactions"}
          </div>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Transaction ID</TableHead>
                  <TableHead>Order</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Counterparty</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Method</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {payments.map((payment) => {
                  const isSale = paymentRoleLabel(payment) === "Sale";
                  const counterparty = isSale
                    ? getPersonName(payment.buyerId, "Buyer")
                    : getPersonName(payment.sellerId, "Seller");
                  return (
                    <TableRow key={paymentId(payment) || payment.orderId}>
                      <TableCell className="font-mono text-[0.7rem] font-bold text-foreground">
                        {payment.transactionId ?? paymentId(payment)}
                      </TableCell>
                      <TableCell className="font-mono text-xs font-bold">
                        #{String(payment.orderId).slice(-8).toUpperCase()}
                      </TableCell>
                      <TableCell>
                        <span
                          className={cn(
                            "inline-flex rounded-full border px-2.5 py-0.5 text-[0.68rem] font-bold",
                            isSale
                              ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                              : "border-sky-200 bg-sky-50 text-sky-700"
                          )}
                        >
                          {paymentRoleLabel(payment)}
                        </span>
                      </TableCell>
                      <TableCell className="text-muted-foreground">{counterparty}</TableCell>
                      <TableCell className="font-extrabold text-brand-brown-dark">
                        {formatPrice(Number(payment.amount) || 0)}
                      </TableCell>
                      <TableCell className="capitalize text-muted-foreground">
                        {payment.method ?? "stripe"}
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={payment.status} />
                      </TableCell>
                      <TableCell className="whitespace-nowrap text-muted-foreground">
                        {formatDate(payment.createdAt)}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          asChild
                          size="sm"
                          variant="outline"
                          className="rounded-lg border-brand-border font-bold"
                        >
                          <Link href={orderHref(payment)}>View Order</Link>
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        </div>
      )}
    </div>
  );
}
