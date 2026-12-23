"use client";

import { useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  CheckCircle2,
  Clock,
  CreditCard,
  Eye,
  Package,
  RefreshCw,
  RotateCcw,
  Search,
  Wallet,
  X,
} from "lucide-react";
import { toast } from "sonner";
import {
  AdminErrorState,
  AdminStatCard,
  AdminStatusBadge,
  AdminThumb,
  adminInputClass,
  adminPanelClass,
} from "@/components/dashboard/admin/AdminUi";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
  getBuyerInfo,
  getSellerInfo,
  isOrderPaid,
} from "@/lib/seller";
import { cn } from "@/lib/utils";
import {
  dashboardApi,
  getId,
  getOrderListingImage,
  getOrderListingTitle,
  getPersonName,
  type ApiOrder,
  type ApiPayment,
} from "@/services/dashboardApi";

const PAYMENT_STATUSES = [
  "paid",
  "completed",
  "pending",
  "unpaid",
  "failed",
  "refunded",
] as const;

function paymentBuyerName(payment: ApiPayment, order?: ApiOrder) {
  if (order) return getBuyerInfo(order).name;
  return getPersonName(payment.buyerId, "Buyer");
}

function paymentSellerName(payment: ApiPayment, order?: ApiOrder) {
  if (order) return getSellerInfo(order).name;
  return getPersonName(payment.sellerId, "Seller");
}

function isSuccessfulPayment(payment: ApiPayment) {
  return payment.status === "paid" || payment.status === "completed";
}

function TransactionsLoading() {
  return (
    <div className="space-y-5" aria-label="Loading transactions">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="h-[104px] animate-pulse rounded-2xl border border-brand-border/60 bg-white/70"
          />
        ))}
      </div>
      <div className={`${adminPanelClass} p-4 sm:p-5`}>
        <div className="flex flex-wrap gap-2">
          {Array.from({ length: 3 }).map((_, index) => (
            <div
              key={index}
              className="h-10 w-36 animate-pulse rounded-xl bg-secondary"
            />
          ))}
        </div>
        <div className="mt-5 space-y-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <div key={index} className="flex items-center gap-3">
              <div className="size-10 animate-pulse rounded-xl bg-secondary" />
              <div className="flex-1 space-y-2">
                <div className="h-3 w-2/5 animate-pulse rounded bg-secondary" />
                <div className="h-2.5 w-1/4 animate-pulse rounded bg-secondary" />
              </div>
              <div className="h-6 w-16 animate-pulse rounded-full bg-secondary" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function AdminTransactionsPage() {
  const [payments, setPayments] = useState<ApiPayment[]>([]);
  const [orders, setOrders] = useState<ApiOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [methodFilter, setMethodFilter] = useState<string>("all");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    Promise.all([
      dashboardApi.getPayments(),
      dashboardApi.getOrders("type=all&limit=100"),
    ])
      .then(([paymentItems, orderItems]) => {
        if (!active) return;
        setPayments(paymentItems);
        setOrders(orderItems);
        setError(null);
      })
      .catch((err) => {
        if (!active) return;
        const message =
          err instanceof Error
            ? err.message
            : "Could not load transactions.";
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

  function retryLoad() {
    setLoading(true);
    setError(null);
    setReloadKey((key) => key + 1);
  }

  const orderById = useMemo(() => {
    const map = new Map<string, ApiOrder>();
    for (const order of orders) {
      const id = getId(order);
      if (id) map.set(id, order);
    }
    return map;
  }, [orders]);

  const methods = useMemo(() => {
    const set = new Set<string>();
    for (const payment of payments) {
      set.add((payment.method || "stripe").toLowerCase());
    }
    return [...set].sort();
  }, [payments]);

  const stats = useMemo(() => {
    let revenue = 0;
    let successful = 0;
    let pending = 0;
    let refunded = 0;
    let failed = 0;
    for (const payment of payments) {
      if (isSuccessfulPayment(payment)) {
        successful += 1;
        revenue += payment.amount;
      } else if (payment.status === "refunded") {
        refunded += 1;
      } else if (payment.status === "failed") {
        failed += 1;
      } else {
        pending += 1;
      }
    }
    return {
      total: payments.length,
      revenue,
      successful,
      pending,
      refunded,
      failed,
    };
  }, [payments]);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return payments.filter((payment) => {
      if (statusFilter !== "all" && payment.status !== statusFilter) {
        return false;
      }
      if (
        methodFilter !== "all" &&
        (payment.method || "stripe").toLowerCase() !== methodFilter
      ) {
        return false;
      }
      if (!query) return true;

      const id = getId(payment);
      const orderId = getId(payment.orderId);
      const order = orderById.get(orderId);
      const haystack = [
        payment.transactionId ?? "",
        id,
        orderId,
        paymentBuyerName(payment, order),
        paymentSellerName(payment, order),
        payment.method ?? "stripe",
        order ? getOrderListingTitle(order) : "",
      ];
      return haystack.some((value) => value.toLowerCase().includes(query));
    });
  }, [payments, search, statusFilter, methodFilter, orderById]);

  const selected = selectedId
    ? payments.find((payment) => getId(payment) === selectedId) ?? null
    : null;

  const hasActiveFilters =
    search.trim().length > 0 ||
    statusFilter !== "all" ||
    methodFilter !== "all";

  function clearFilters() {
    setSearch("");
    setStatusFilter("all");
    setMethodFilter("all");
  }

  if (loading) return <TransactionsLoading />;

  if (error) {
    return (
      <AdminErrorState
        title="Could not load transactions"
        message={error}
        onRetry={retryLoad}
      />
    );
  }

  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <AdminStatCard
          label="Verified Revenue"
          value={formatPrice(stats.revenue)}
          icon={Wallet}
          tone="amber"
          hint="From paid & completed payments"
        />
        <AdminStatCard
          label="Total Transactions"
          value={stats.total}
          icon={CreditCard}
          tone="blue"
          hint={`${stats.successful} successful payments`}
        />
        <AdminStatCard
          label="Pending Payments"
          value={stats.pending}
          icon={Clock}
          tone="green"
          hint="Awaiting payment confirmation"
        />
        <AdminStatCard
          label="Refunded / Failed"
          value={stats.refunded + stats.failed}
          icon={RotateCcw}
          tone="red"
          hint={`${stats.refunded} refunded • ${stats.failed} failed`}
        />
      </div>

      <section className={`${adminPanelClass} overflow-hidden`}>
        <div className="flex flex-col gap-4 border-b border-brand-border/70 p-4 sm:p-5">
          <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative w-full lg:max-w-md">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground/80"
              />
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search transaction, order, buyer, seller..."
                aria-label="Search transactions"
                className={cn(
                  adminInputClass,
                  "h-10 w-full pl-9 pr-9 text-xs"
                )}
              />
              {search ? (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  aria-label="Clear transaction search"
                  className="absolute right-3 top-1/2 grid size-5 -translate-y-1/2 cursor-pointer place-items-center rounded-full text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                >
                  <X aria-hidden="true" className="size-3.5" />
                </button>
              ) : null}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                aria-label="Filter transactions by status"
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value)}
                className="h-10 cursor-pointer rounded-xl border border-brand-border bg-white px-3 text-xs font-bold capitalize text-foreground outline-none transition-colors focus:border-brand-brown focus:ring-2 focus:ring-brand-orange/20"
              >
                <option value="all">All Statuses</option>
                {PAYMENT_STATUSES.map((status) => (
                  <option key={status} value={status} className="capitalize">
                    {status}
                  </option>
                ))}
              </select>

              <select
                aria-label="Filter transactions by payment method"
                value={methodFilter}
                onChange={(event) => setMethodFilter(event.target.value)}
                className="h-10 cursor-pointer rounded-xl border border-brand-border bg-white px-3 text-xs font-bold capitalize text-foreground outline-none transition-colors focus:border-brand-brown focus:ring-2 focus:ring-brand-orange/20"
              >
                <option value="all">All Methods</option>
                {methods.map((method) => (
                  <option key={method} value={method} className="capitalize">
                    {method}
                  </option>
                ))}
              </select>

              <Button
                type="button"
                variant="outline"
                onClick={retryLoad}
                aria-label="Refresh transactions"
                className="h-10 w-10 shrink-0 rounded-xl border-brand-border bg-white p-0"
              >
                <RefreshCw aria-hidden="true" className="size-4" />
              </Button>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-muted-foreground">
            <p>
              Showing{" "}
              <span className="font-extrabold text-foreground">
                {filtered.length}
              </span>{" "}
              of{" "}
              <span className="font-extrabold text-foreground">
                {payments.length}
              </span>{" "}
              payment records. All amounts are verified against Stripe checkout
              sessions.
            </p>
            {hasActiveFilters ? (
              <button
                type="button"
                onClick={clearFilters}
                className="cursor-pointer text-[11px] font-extrabold text-brand-brown-dark underline decoration-brand-orange/50 underline-offset-2 transition-colors hover:text-brand-orange"
              >
                Clear filters
              </button>
            ) : null}
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-5 py-14 text-center">
            <span className="grid size-12 place-items-center rounded-2xl bg-secondary text-brand-brown-dark">
              <CreditCard aria-hidden="true" className="size-5" />
            </span>
            <p className="mt-3 text-sm font-extrabold text-foreground">
              {payments.length === 0
                ? "No transactions recorded yet"
                : "No transactions match your filters"}
            </p>
            <p className="mt-1 max-w-xs text-xs leading-relaxed text-muted-foreground">
              {payments.length === 0
                ? "Stripe payment records with unique transaction IDs will appear here once buyers pay for orders."
                : "Try a different search term or adjust the status and method filters."}
            </p>
            {hasActiveFilters ? (
              <Button
                type="button"
                variant="outline"
                onClick={clearFilters}
                className="mt-4 h-9 rounded-xl border-brand-border bg-white px-4 text-xs font-bold"
              >
                Clear Filters
              </Button>
            ) : null}
          </div>
        ) : (
          <>
            <div className="hidden overflow-x-auto xl:block">
              <Table>
                <TableHeader>
                  <TableRow className="border-brand-border/60 hover:bg-transparent">
                    <TableHead className="pl-5 text-[10px] font-extrabold uppercase tracking-[0.08em] text-muted-foreground">
                      Transaction
                    </TableHead>
                    <TableHead className="text-[10px] font-extrabold uppercase tracking-[0.08em] text-muted-foreground">
                      Order
                    </TableHead>
                    <TableHead className="text-[10px] font-extrabold uppercase tracking-[0.08em] text-muted-foreground">
                      Buyer
                    </TableHead>
                    <TableHead className="text-[10px] font-extrabold uppercase tracking-[0.08em] text-muted-foreground">
                      Seller
                    </TableHead>
                    <TableHead className="text-[10px] font-extrabold uppercase tracking-[0.08em] text-muted-foreground">
                      Amount
                    </TableHead>
                    <TableHead className="text-[10px] font-extrabold uppercase tracking-[0.08em] text-muted-foreground">
                      Method
                    </TableHead>
                    <TableHead className="text-[10px] font-extrabold uppercase tracking-[0.08em] text-muted-foreground">
                      Status
                    </TableHead>
                    <TableHead className="text-[10px] font-extrabold uppercase tracking-[0.08em] text-muted-foreground">
                      Date
                    </TableHead>
                    <TableHead className="pr-5 text-right text-[10px] font-extrabold uppercase tracking-[0.08em] text-muted-foreground">
                      Details
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.map((payment) => {
                    const id = getId(payment);
                    const orderId = getId(payment.orderId);
                    const order = orderById.get(orderId);
                    return (
                      <TableRow
                        key={id}
                        className="border-brand-border/50 hover:bg-[#fffaf4]"
                      >
                        <TableCell className="py-3 pl-5">
                          <p className="max-w-[170px] truncate font-mono text-[11px] font-extrabold text-brand-brown-dark">
                            {payment.transactionId ?? id.slice(-14).toUpperCase()}
                          </p>
                          <p className="text-[10px] text-muted-foreground">
                            ID: {id.slice(-8)}
                          </p>
                        </TableCell>
                        <TableCell>
                          <p className="whitespace-nowrap font-mono text-[11px] font-bold text-foreground">
                            #{orderId.slice(-8).toUpperCase()}
                          </p>
                          {order ? (
                            <p className="max-w-[140px] truncate text-[10px] text-muted-foreground">
                              {getOrderListingTitle(order)}
                            </p>
                          ) : (
                            <p className="text-[10px] text-muted-foreground">
                              Order not in latest 100
                            </p>
                          )}
                        </TableCell>
                        <TableCell className="max-w-[130px] truncate text-[12px] font-bold text-foreground">
                          {paymentBuyerName(payment, order)}
                        </TableCell>
                        <TableCell className="max-w-[130px] truncate text-[12px] font-semibold text-muted-foreground">
                          {paymentSellerName(payment, order)}
                        </TableCell>
                        <TableCell className="whitespace-nowrap text-[12px] font-extrabold text-foreground">
                          {formatPrice(payment.amount)}
                        </TableCell>
                        <TableCell className="whitespace-nowrap text-[11px] font-semibold capitalize text-muted-foreground">
                          {payment.method ?? "stripe"}
                        </TableCell>
                        <TableCell>
                          <AdminStatusBadge status={payment.status} />
                        </TableCell>
                        <TableCell className="whitespace-nowrap text-[11px] text-muted-foreground">
                          {formatDate(payment.createdAt)}
                        </TableCell>
                        <TableCell className="pr-5 text-right">
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => setSelectedId(id)}
                            className="h-8 gap-1 rounded-lg border-brand-border px-2.5 text-[11px] font-bold"
                          >
                            <Eye aria-hidden="true" className="size-3.5" />
                            View
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>

            <div className="grid gap-3 p-4 sm:grid-cols-2 xl:hidden">
              {filtered.map((payment) => {
                const id = getId(payment);
                const orderId = getId(payment.orderId);
                const order = orderById.get(orderId);
                return (
                  <article
                    key={id}
                    className="flex flex-col rounded-2xl border border-brand-border/75 bg-[#fffdfa] p-3.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="min-w-0 truncate font-mono text-[11px] font-extrabold text-brand-brown-dark">
                        {payment.transactionId ?? id.slice(-14).toUpperCase()}
                      </p>
                      <AdminStatusBadge status={payment.status} />
                    </div>

                    <p className="mt-1.5 text-[18px] font-extrabold tracking-[-0.02em] text-foreground">
                      {formatPrice(payment.amount)}
                    </p>

                    <div className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1.5 rounded-xl bg-secondary/60 p-2.5 text-[11px]">
                      <div>
                        <p className="text-muted-foreground">Order</p>
                        <p className="font-mono font-extrabold text-foreground">
                          #{orderId.slice(-8).toUpperCase()}
                        </p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Method</p>
                        <p className="font-extrabold capitalize text-foreground">
                          {payment.method ?? "stripe"}
                        </p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Buyer</p>
                        <p className="truncate font-bold text-foreground">
                          {paymentBuyerName(payment, order)}
                        </p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Seller</p>
                        <p className="truncate font-bold text-foreground">
                          {paymentSellerName(payment, order)}
                        </p>
                      </div>
                    </div>

                    <div className="mt-2.5 flex items-center justify-between gap-2 text-[10px] text-muted-foreground">
                      <span className="inline-flex items-center gap-1">
                        <CalendarDays aria-hidden="true" className="size-3" />
                        {formatDate(payment.createdAt)}
                      </span>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => setSelectedId(id)}
                        className="h-8 gap-1.5 rounded-lg border-brand-border px-3 text-[11px] font-bold"
                      >
                        <Eye aria-hidden="true" className="size-3.5" />
                        Details
                      </Button>
                    </div>
                  </article>
                );
              })}
            </div>
          </>
        )}
      </section>

      <Dialog
        open={Boolean(selected)}
        onOpenChange={(open) => {
          if (!open) setSelectedId(null);
        }}
      >
        <DialogContent className="max-h-[90vh] overflow-y-auto rounded-2xl border-brand-border bg-white sm:max-w-lg">
          {selected ? (
            <TransactionDetails
              payment={selected}
              order={orderById.get(getId(selected.orderId))}
              onClose={() => setSelectedId(null)}
            />
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function TransactionDetails({
  payment,
  order,
  onClose,
}: {
  payment: ApiPayment;
  order?: ApiOrder;
  onClose: () => void;
}) {
  const id = getId(payment);
  const orderId = getId(payment.orderId);
  const successful = isSuccessfulPayment(payment);
  const orderPaid = order ? isOrderPaid(order) : false;

  return (
    <>
      <DialogHeader>
        <div className="flex items-start justify-between gap-2 pr-6">
          <div className="min-w-0">
            <DialogTitle className="text-lg font-extrabold tracking-[-0.02em] text-foreground">
              Transaction Details
            </DialogTitle>
            <DialogDescription className="mt-1 break-all font-mono text-[11px] text-muted-foreground">
              {payment.transactionId ?? id}
            </DialogDescription>
          </div>
          <AdminStatusBadge status={payment.status} />
        </div>
      </DialogHeader>

      <div className="rounded-2xl border border-brand-border/75 bg-[#fffdfa] p-4 text-center">
        <p className="text-[10px] font-extrabold uppercase tracking-[0.08em] text-muted-foreground">
          {successful ? "Verified Payment Amount" : "Payment Amount"}
        </p>
        <p className="mt-1.5 font-sans text-3xl font-extrabold tracking-[-0.03em] text-brand-brown-dark">
          {formatPrice(payment.amount)}
        </p>
        <p className="mt-1 text-[11px] text-muted-foreground">
          {successful ? (
            <span className="inline-flex items-center gap-1 text-emerald-700">
              <CheckCircle2 aria-hidden="true" className="size-3.5" />
              Confirmed via {(payment.method ?? "stripe").toUpperCase()}
            </span>
          ) : (
            <span className="inline-flex items-center gap-1">
              <Clock aria-hidden="true" className="size-3.5" />
              Status: {payment.status}
            </span>
          )}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-2.5 text-[11px]">
        <div className="rounded-xl border border-brand-border/75 bg-[#fffdfa] p-3">
          <p className="text-[10px] font-extrabold uppercase tracking-[0.08em] text-muted-foreground">
            Transaction ID
          </p>
          <p className="mt-1 break-all font-mono font-extrabold text-foreground">
            {payment.transactionId ?? id}
          </p>
        </div>
        <div className="rounded-xl border border-brand-border/75 bg-[#fffdfa] p-3">
          <p className="text-[10px] font-extrabold uppercase tracking-[0.08em] text-muted-foreground">
            Order ID
          </p>
          <p className="mt-1 font-mono font-extrabold text-foreground">
            #{orderId.slice(-8).toUpperCase()}
          </p>
        </div>
        <div className="rounded-xl border border-brand-border/75 bg-[#fffdfa] p-3">
          <p className="text-[10px] font-extrabold uppercase tracking-[0.08em] text-muted-foreground">
            Buyer
          </p>
          <p className="mt-1 truncate font-extrabold text-foreground">
            {paymentBuyerName(payment, order)}
          </p>
        </div>
        <div className="rounded-xl border border-brand-border/75 bg-[#fffdfa] p-3">
          <p className="text-[10px] font-extrabold uppercase tracking-[0.08em] text-muted-foreground">
            Seller
          </p>
          <p className="mt-1 truncate font-extrabold text-foreground">
            {paymentSellerName(payment, order)}
          </p>
        </div>
        <div className="rounded-xl border border-brand-border/75 bg-[#fffdfa] p-3">
          <p className="text-[10px] font-extrabold uppercase tracking-[0.08em] text-muted-foreground">
            Method & Currency
          </p>
          <p className="mt-1 font-extrabold uppercase text-foreground">
            {payment.method ?? "stripe"} • {payment.currency ?? "bdt"}
          </p>
        </div>
        <div className="rounded-xl border border-brand-border/75 bg-[#fffdfa] p-3">
          <p className="text-[10px] font-extrabold uppercase tracking-[0.08em] text-muted-foreground">
            Recorded
          </p>
          <p className="mt-1 font-extrabold text-foreground">
            {formatDate(payment.createdAt)}
          </p>
        </div>
      </div>

      <div className="rounded-xl border border-brand-border/75">
        <div className="flex items-center justify-between gap-2 border-b border-brand-border/70 px-3.5 py-2.5">
          <p className="flex items-center gap-1.5 text-xs font-extrabold text-foreground">
            <CreditCard
              aria-hidden="true"
              className="size-3.5 text-brand-orange"
            />
            Linked Order
          </p>
          {order ? (
            <div className="flex flex-wrap gap-1.5">
              <AdminStatusBadge status={order.paymentStatus} />
              <AdminStatusBadge status={order.status} />
            </div>
          ) : null}
        </div>
        {order ? (
          <div className="p-3.5">
            <div className="flex items-center gap-3">
              <AdminThumb
                src={getOrderListingImage(order)}
                alt={getOrderListingTitle(order)}
                className="size-12 rounded-xl"
                icon={Package}
              />
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-extrabold text-foreground">
                  {getOrderListingTitle(order)}
                </p>
                <p className="mt-0.5 text-[11px] text-muted-foreground">
                  Order #{getId(order).slice(-8).toUpperCase()} •{" "}
                  {formatPrice(order.amount)}
                </p>
                <p className="mt-0.5 text-[10px] text-muted-foreground">
                  Placed {formatDate(order.createdAt)} • Order{" "}
                  {orderPaid ? "paid" : "not paid"}
                </p>
              </div>
            </div>
          </div>
        ) : (
          <p className="px-3.5 py-4 text-xs text-muted-foreground">
            This payment&apos;s order is older than the latest 100 orders loaded
            in the admin view.
          </p>
        )}
      </div>

      <DialogFooter>
        <Button
          type="button"
          variant="outline"
          onClick={onClose}
          className="h-9 rounded-xl border-brand-border text-xs font-bold"
        >
          Close
        </Button>
      </DialogFooter>
    </>
  );
}
