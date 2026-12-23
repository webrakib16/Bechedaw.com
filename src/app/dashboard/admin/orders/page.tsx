"use client";

import { useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  CheckCircle2,
  Clock,
  CreditCard,
  Eye,
  MapPin,
  Package,
  RefreshCw,
  RotateCcw,
  Search,
  ShoppingBag,
  Truck,
  User,
  Wallet,
  X,
} from "lucide-react";
import { toast } from "sonner";
import ConfirmDialog from "@/components/dashboard/ConfirmDialog";
import {
  AdminAvatar,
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
  formatShippingAddress,
  getId,
  getOrderListingId,
  getOrderListingImage,
  getOrderListingTitle,
  type ApiOrder,
  type ApiPayment,
} from "@/services/dashboardApi";

type DateFilter = "all" | "today" | "7d" | "30d" | "90d";

const STATUS_OPTIONS = [
  "pending",
  "confirmed",
  "shipped",
  "delivered",
  "cancelled",
  "refunded",
] as const;

const PAYMENT_OPTIONS = [
  "unpaid",
  "pending",
  "paid",
  "completed",
  "failed",
  "refunded",
] as const;

function canProcessOrder(order: ApiOrder) {
  return !["shipped", "delivered", "cancelled", "refunded"].includes(
    order.status
  );
}

function matchesDate(order: ApiOrder, filter: DateFilter) {
  if (filter === "all") return true;
  const created = new Date(order.createdAt).getTime();
  if (Number.isNaN(created)) return true;
  if (filter === "today") {
    const now = new Date();
    const start = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate()
    ).getTime();
    return created >= start;
  }
  const days = filter === "7d" ? 7 : filter === "30d" ? 30 : 90;
  return created >= Date.now() - days * 24 * 60 * 60 * 1000;
}

function OrdersLoading() {
  return (
    <div className="space-y-5" aria-label="Loading orders">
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
          {Array.from({ length: 4 }).map((_, index) => (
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

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<ApiOrder[]>([]);
  const [payments, setPayments] = useState<ApiPayment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [paymentFilter, setPaymentFilter] = useState<string>("all");
  const [dateFilter, setDateFilter] = useState<DateFilter>("all");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [actionTargetId, setActionTargetId] = useState<string | null>(null);
  const [actionBusy, setActionBusy] = useState(false);

  useEffect(() => {
    let active = true;

    Promise.all([
      dashboardApi.getOrders("type=all&limit=100"),
      dashboardApi.getPayments(),
    ])
      .then(([orderItems, paymentItems]) => {
        if (!active) return;
        setOrders(orderItems);
        setPayments(paymentItems);
        setError(null);
      })
      .catch((err) => {
        if (!active) return;
        const message =
          err instanceof Error ? err.message : "Could not load orders.";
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

  const paymentByOrder = useMemo(() => {
    const map = new Map<string, ApiPayment>();
    for (const payment of payments) {
      const orderId = getId(payment.orderId);
      if (orderId) map.set(orderId, payment);
    }
    return map;
  }, [payments]);

  const stats = useMemo(() => {
    let paidOrders = 0;
    let revenue = 0;
    let refunded = 0;
    let pendingShipments = 0;
    for (const order of orders) {
      if (isOrderPaid(order)) {
        paidOrders += 1;
        revenue += order.amount;
      }
      if (order.status === "refunded") refunded += 1;
      if (
        isOrderPaid(order) &&
        ["pending", "confirmed", "paid"].includes(order.status)
      ) {
        pendingShipments += 1;
      }
    }
    return {
      total: orders.length,
      paidOrders,
      revenue,
      refunded,
      pendingShipments,
    };
  }, [orders]);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return orders.filter((order) => {
      if (statusFilter !== "all" && order.status !== statusFilter) {
        return false;
      }
      if (
        paymentFilter !== "all" &&
        order.paymentStatus !== paymentFilter
      ) {
        return false;
      }
      if (!matchesDate(order, dateFilter)) return false;
      if (!query) return true;

      const buyer = getBuyerInfo(order);
      const seller = getSellerInfo(order);
      const orderId = getId(order);
      const payment = paymentByOrder.get(orderId);
      const haystack = [
        orderId,
        buyer.name,
        buyer.email ?? "",
        seller.name,
        seller.email ?? "",
        getOrderListingTitle(order),
        payment?.transactionId ?? "",
        payment?.method ?? "",
      ];
      return haystack.some((value) => value.toLowerCase().includes(query));
    });
  }, [
    orders,
    search,
    statusFilter,
    paymentFilter,
    dateFilter,
    paymentByOrder,
  ]);

  const selected = selectedId
    ? orders.find((order) => getId(order) === selectedId) ?? null
    : null;
  const actionTarget = actionTargetId
    ? orders.find((order) => getId(order) === actionTargetId) ?? null
    : null;

  const hasActiveFilters =
    search.trim().length > 0 ||
    statusFilter !== "all" ||
    paymentFilter !== "all" ||
    dateFilter !== "all";

  function clearFilters() {
    setSearch("");
    setStatusFilter("all");
    setPaymentFilter("all");
    setDateFilter("all");
  }

  async function confirmAction() {
    if (!actionTarget) return;
    const id = getId(actionTarget);
    const wasPaid = isOrderPaid(actionTarget);
    setActionBusy(true);
    try {
      await dashboardApi.cancelOrder(id);
      const nextStatus = wasPaid ? "refunded" : "cancelled";
      const nextPaymentStatus = wasPaid
        ? "refunded"
        : actionTarget.paymentStatus;
      setOrders((prev) =>
        prev.map((order) =>
          getId(order) === id
            ? {
                ...order,
                status: nextStatus,
                paymentStatus: nextPaymentStatus,
              }
            : order
        )
      );
      if (wasPaid) {
        setPayments((prev) =>
          prev.map((payment) =>
            getId(payment.orderId) === id &&
            ["paid", "completed"].includes(payment.status)
              ? { ...payment, status: "refunded" }
              : payment
          )
        );
      }
      toast.success(
        wasPaid
          ? `Refund processed for order #${id.slice(-8).toUpperCase()}. The listing is available again.`
          : `Order #${id.slice(-8).toUpperCase()} cancelled.`
      );
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : "Could not update this order."
      );
    } finally {
      setActionBusy(false);
      setActionTargetId(null);
    }
  }

  if (loading) return <OrdersLoading />;

  if (error) {
    return (
      <AdminErrorState
        title="Could not load orders"
        message={error}
        onRetry={retryLoad}
      />
    );
  }

  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <AdminStatCard
          label="Total Orders"
          value={stats.total}
          icon={ShoppingBag}
          tone="blue"
          hint={`${stats.pendingShipments} waiting to ship`}
        />
        <AdminStatCard
          label="Paid Orders"
          value={stats.paidOrders}
          icon={CheckCircle2}
          tone="green"
          hint="Confirmed payments"
        />
        <AdminStatCard
          label="Paid Order Value"
          value={formatPrice(stats.revenue)}
          icon={Wallet}
          tone="amber"
          hint="Verified revenue"
        />
        <AdminStatCard
          label="Refunded Orders"
          value={stats.refunded}
          icon={RotateCcw}
          tone="red"
          hint="Refunded to buyers"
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
                placeholder="Search order ID, buyer, seller, listing, txn..."
                aria-label="Search orders"
                className={cn(
                  adminInputClass,
                  "h-10 w-full pl-9 pr-9 text-xs"
                )}
              />
              {search ? (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  aria-label="Clear order search"
                  className="absolute right-3 top-1/2 grid size-5 -translate-y-1/2 cursor-pointer place-items-center rounded-full text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                >
                  <X aria-hidden="true" className="size-3.5" />
                </button>
              ) : null}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                aria-label="Filter orders by status"
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value)}
                className="h-10 cursor-pointer rounded-xl border border-brand-border bg-white px-3 text-xs font-bold capitalize text-foreground outline-none transition-colors focus:border-brand-brown focus:ring-2 focus:ring-brand-orange/20"
              >
                <option value="all">All Statuses</option>
                {STATUS_OPTIONS.map((status) => (
                  <option key={status} value={status} className="capitalize">
                    {status}
                  </option>
                ))}
              </select>

              <select
                aria-label="Filter orders by payment status"
                value={paymentFilter}
                onChange={(event) => setPaymentFilter(event.target.value)}
                className="h-10 cursor-pointer rounded-xl border border-brand-border bg-white px-3 text-xs font-bold capitalize text-foreground outline-none transition-colors focus:border-brand-brown focus:ring-2 focus:ring-brand-orange/20"
              >
                <option value="all">All Payments</option>
                {PAYMENT_OPTIONS.map((status) => (
                  <option key={status} value={status} className="capitalize">
                    {status}
                  </option>
                ))}
              </select>

              <select
                aria-label="Filter orders by date"
                value={dateFilter}
                onChange={(event) =>
                  setDateFilter(event.target.value as DateFilter)
                }
                className="h-10 cursor-pointer rounded-xl border border-brand-border bg-white px-3 text-xs font-bold text-foreground outline-none transition-colors focus:border-brand-brown focus:ring-2 focus:ring-brand-orange/20"
              >
                <option value="all">All Dates</option>
                <option value="today">Today</option>
                <option value="7d">Last 7 Days</option>
                <option value="30d">Last 30 Days</option>
                <option value="90d">Last 90 Days</option>
              </select>

              <Button
                type="button"
                variant="outline"
                onClick={retryLoad}
                aria-label="Refresh orders"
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
                {orders.length}
              </span>{" "}
              orders. Process refunds for paid orders before they are shipped.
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
              <ShoppingBag aria-hidden="true" className="size-5" />
            </span>
            <p className="mt-3 text-sm font-extrabold text-foreground">
              {orders.length === 0
                ? "No orders have been placed yet"
                : "No orders match your filters"}
            </p>
            <p className="mt-1 max-w-xs text-xs leading-relaxed text-muted-foreground">
              {orders.length === 0
                ? "Buyer orders will appear here as soon as someone purchases a listing."
                : "Try a different search term or adjust the status, payment or date filters."}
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
                      Order
                    </TableHead>
                    <TableHead className="text-[10px] font-extrabold uppercase tracking-[0.08em] text-muted-foreground">
                      Listing
                    </TableHead>
                    <TableHead className="text-[10px] font-extrabold uppercase tracking-[0.08em] text-muted-foreground">
                      Buyer / Seller
                    </TableHead>
                    <TableHead className="text-[10px] font-extrabold uppercase tracking-[0.08em] text-muted-foreground">
                      Amount
                    </TableHead>
                    <TableHead className="text-[10px] font-extrabold uppercase tracking-[0.08em] text-muted-foreground">
                      Payment
                    </TableHead>
                    <TableHead className="text-[10px] font-extrabold uppercase tracking-[0.08em] text-muted-foreground">
                      Status
                    </TableHead>
                    <TableHead className="pr-5 text-right text-[10px] font-extrabold uppercase tracking-[0.08em] text-muted-foreground">
                      Actions
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.map((order) => {
                    const id = getId(order);
                    const buyer = getBuyerInfo(order);
                    const seller = getSellerInfo(order);
                    const title = getOrderListingTitle(order);
                    return (
                      <TableRow
                        key={id}
                        className="border-brand-border/50 hover:bg-[#fffaf4]"
                      >
                        <TableCell className="py-3 pl-5">
                          <p className="whitespace-nowrap font-mono text-[11px] font-extrabold text-brand-brown-dark">
                            #{id.slice(-8).toUpperCase()}
                          </p>
                          <p className="mt-0.5 whitespace-nowrap text-[10px] text-muted-foreground">
                            {formatDate(order.createdAt)}
                          </p>
                        </TableCell>
                        <TableCell>
                          <div className="flex max-w-[210px] items-center gap-2.5">
                            <AdminThumb
                              src={getOrderListingImage(order)}
                              alt={title}
                              className="size-10 rounded-xl"
                              icon={Package}
                            />
                            <span className="truncate text-[12px] font-bold text-foreground">
                              {title}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <p className="max-w-[130px] truncate text-[11px] font-bold text-foreground">
                            {buyer.name}
                          </p>
                          <p className="max-w-[130px] truncate text-[10px] text-muted-foreground">
                            Seller: {seller.name}
                          </p>
                        </TableCell>
                        <TableCell className="whitespace-nowrap text-[12px] font-extrabold text-foreground">
                          {formatPrice(order.amount)}
                        </TableCell>
                        <TableCell>
                          <AdminStatusBadge status={order.paymentStatus} />
                        </TableCell>
                        <TableCell>
                          <AdminStatusBadge status={order.status} />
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
              {filtered.map((order) => {
                const id = getId(order);
                const buyer = getBuyerInfo(order);
                const seller = getSellerInfo(order);
                const title = getOrderListingTitle(order);
                return (
                  <article
                    key={id}
                    className="flex flex-col rounded-2xl border border-brand-border/75 bg-[#fffdfa] p-3.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-mono text-[11px] font-extrabold text-brand-brown-dark">
                        #{id.slice(-8).toUpperCase()}
                      </p>
                      <span className="inline-flex items-center gap-1 text-[10px] text-muted-foreground">
                        <CalendarDays
                          aria-hidden="true"
                          className="size-3"
                        />
                        {formatDate(order.createdAt)}
                      </span>
                    </div>

                    <div className="mt-2.5 flex items-start gap-2.5">
                      <AdminThumb
                        src={getOrderListingImage(order)}
                        alt={title}
                        className="size-12 rounded-xl"
                        icon={Package}
                      />
                      <div className="min-w-0 flex-1">
                        <p className="line-clamp-1 text-[12px] font-extrabold text-foreground">
                          {title}
                        </p>
                        <p className="mt-0.5 truncate text-[10px] text-muted-foreground">
                          {buyer.name} ← {seller.name}
                        </p>
                        <p className="mt-1 text-[13px] font-extrabold text-brand-brown-dark">
                          {formatPrice(order.amount)}
                        </p>
                      </div>
                    </div>

                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      <AdminStatusBadge status={order.paymentStatus} />
                      <AdminStatusBadge status={order.status} />
                    </div>

                    <div className="mt-3 flex gap-2 border-t border-brand-border/60 pt-3">
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => setSelectedId(id)}
                        className="h-8 flex-1 gap-1.5 rounded-lg border-brand-border text-[11px] font-bold"
                      >
                        <Eye aria-hidden="true" className="size-3.5" />
                        View Details
                      </Button>
                      {canProcessOrder(order) ? (
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() => setActionTargetId(id)}
                          className="h-8 flex-1 gap-1.5 rounded-lg border-red-200 text-[11px] font-extrabold text-red-600 hover:bg-red-50"
                        >
                          {isOrderPaid(order) ? (
                            <RotateCcw
                              aria-hidden="true"
                              className="size-3.5"
                            />
                          ) : (
                            <X aria-hidden="true" className="size-3.5" />
                          )}
                          {isOrderPaid(order) ? "Refund" : "Cancel"}
                        </Button>
                      ) : null}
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
        <DialogContent className="max-h-[90vh] overflow-y-auto rounded-2xl border-brand-border bg-white sm:max-w-2xl">
          {selected ? (
            <OrderDetails
              order={selected}
              payment={paymentByOrder.get(getId(selected))}
              onAction={() => setActionTargetId(getId(selected))}
              onClose={() => setSelectedId(null)}
            />
          ) : null}
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(actionTarget)}
        onOpenChange={(open) => {
          if (!open && !actionBusy) setActionTargetId(null);
        }}
        title={
          actionTarget && isOrderPaid(actionTarget)
            ? "Issue a refund for this order?"
            : "Cancel this order?"
        }
        description={
          actionTarget
            ? isOrderPaid(actionTarget)
              ? `Order #${getId(actionTarget)
                  .slice(-8)
                  .toUpperCase()} will be marked as refunded and ${formatPrice(
                  actionTarget.amount
                )} will be returned to ${getBuyerInfo(actionTarget).name}. The listing will be re-opened for sale.`
              : `Order #${getId(actionTarget)
                  .slice(-8)
                  .toUpperCase()} will be cancelled and the buyer will no longer be able to pay for it.`
            : ""
        }
        confirmLabel={
          actionBusy
            ? "Processing..."
            : actionTarget && isOrderPaid(actionTarget)
              ? "Issue Refund"
              : "Cancel Order"
        }
        destructive
        onConfirm={() => void confirmAction()}
      />
    </div>
  );
}

function OrderDetails({
  order,
  payment,
  onAction,
  onClose,
}: {
  order: ApiOrder;
  payment?: ApiPayment;
  onAction: () => void;
  onClose: () => void;
}) {
  const id = getId(order);
  const buyer = getBuyerInfo(order);
  const seller = getSellerInfo(order);
  const title = getOrderListingTitle(order);
  const listingId = getOrderListingId(order);
  const paid = isOrderPaid(order);
  const processable = canProcessOrder(order);
  const isClosed = ["cancelled", "refunded"].includes(order.status);

  const steps = [
    { label: "Placed", icon: ShoppingBag },
    { label: "Confirmed", icon: CheckCircle2 },
    { label: "Shipped", icon: Truck },
    { label: "Delivered", icon: Package },
  ];
  const currentStep =
    order.status === "delivered"
      ? 3
      : order.status === "shipped"
        ? 2
        : ["confirmed", "paid"].includes(order.status)
          ? 1
          : 0;

  return (
    <>
      <DialogHeader>
        <div className="flex flex-wrap items-start justify-between gap-2 pr-6">
          <div>
            <DialogTitle className="font-mono text-base font-extrabold tracking-[-0.01em] text-foreground sm:text-lg">
              Order #{id.slice(-8).toUpperCase()}
            </DialogTitle>
            <DialogDescription className="mt-1 flex flex-wrap items-center gap-2 text-xs">
              <span className="inline-flex items-center gap-1">
                <CalendarDays aria-hidden="true" className="size-3.5" />
                Placed {formatDate(order.createdAt)}
              </span>
            </DialogDescription>
          </div>
          <div className="flex flex-wrap gap-1.5">
            <AdminStatusBadge status={order.paymentStatus} />
            <AdminStatusBadge status={order.status} />
          </div>
        </div>
      </DialogHeader>

      {isClosed ? (
        <div
          className={cn(
            "rounded-xl border px-3.5 py-2.5 text-xs font-bold",
            order.status === "refunded"
              ? "border-brand-border bg-secondary text-brand-brown-dark"
              : "border-red-200 bg-red-50 text-red-700"
          )}
        >
          {order.status === "refunded"
            ? "This order was refunded to the buyer and the payment status is now refunded."
            : "This order was cancelled before payment was completed."}
        </div>
      ) : (
        <div className="rounded-xl border border-brand-border/75 bg-[#fffdfa] p-3.5">
          <div className="flex items-center justify-between gap-2">
            {steps.map((step, index) => {
              const StepIcon = step.icon;
              const done = index <= currentStep;
              return (
                <div
                  key={step.label}
                  className="flex flex-1 flex-col items-center gap-1.5"
                >
                  <div className="flex w-full items-center">
                    <span
                      className={cn(
                        "h-1 flex-1 rounded-full",
                        index === 0
                          ? "bg-transparent"
                          : index <= currentStep
                            ? "bg-brand-orange"
                            : "bg-secondary"
                      )}
                    />
                    <span
                      className={cn(
                        "grid size-8 shrink-0 place-items-center rounded-full border-2",
                        done
                          ? "border-brand-orange bg-brand-orange text-white"
                          : "border-brand-border bg-white text-muted-foreground"
                      )}
                    >
                      <StepIcon
                        aria-hidden="true"
                        className="size-3.5"
                      />
                    </span>
                    <span
                      className={cn(
                        "h-1 flex-1 rounded-full",
                        index === steps.length - 1
                          ? "bg-transparent"
                          : index < currentStep
                            ? "bg-brand-orange"
                            : "bg-secondary"
                      )}
                    />
                  </div>
                  <span
                    className={cn(
                      "text-[10px] font-extrabold",
                      done ? "text-brand-brown-dark" : "text-muted-foreground"
                    )}
                  >
                    {step.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="flex items-start gap-3 rounded-xl border border-brand-border/75 bg-[#fffdfa] p-3">
        <AdminThumb
          src={getOrderListingImage(order)}
          alt={title}
          className="size-16 rounded-xl"
          icon={Package}
        />
        <div className="min-w-0 flex-1">
          <p className="text-[13px] font-extrabold text-foreground">{title}</p>
          <p className="mt-0.5 text-[11px] text-muted-foreground">
            Listing ID:{" "}
            <span className="font-mono">{listingId || "—"}</span>
          </p>
          <p className="mt-1 text-base font-extrabold text-brand-brown-dark">
            {formatPrice(order.amount)}
          </p>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl border border-brand-border/75 bg-[#fffdfa] p-3">
          <p className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[0.08em] text-muted-foreground">
            <User aria-hidden="true" className="size-3.5 text-brand-orange" />
            Buyer
          </p>
          <div className="mt-2 flex items-center gap-2.5">
            <AdminAvatar
              src={buyer.avatar}
              name={buyer.name}
              className="size-9 text-[11px]"
            />
            <div className="min-w-0">
              <p className="truncate text-xs font-extrabold text-foreground">
                {buyer.name}
              </p>
              <p className="truncate text-[11px] text-muted-foreground">
                {buyer.email || "No email"}
              </p>
            </div>
          </div>
          {buyer.phone ? (
            <p className="mt-1.5 text-[11px] text-muted-foreground">
              Phone: {buyer.phone}
            </p>
          ) : null}
        </div>

        <div className="rounded-xl border border-brand-border/75 bg-[#fffdfa] p-3">
          <p className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[0.08em] text-muted-foreground">
            <Package
              aria-hidden="true"
              className="size-3.5 text-brand-orange"
            />
            Seller
          </p>
          <div className="mt-2 flex items-center gap-2.5">
            <AdminAvatar
              src={seller.avatar}
              name={seller.name}
              className="size-9 text-[11px]"
            />
            <div className="min-w-0">
              <p className="truncate text-xs font-extrabold text-foreground">
                {seller.name}
              </p>
              <p className="truncate text-[11px] text-muted-foreground">
                {seller.email || "No email"}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-brand-border/75 bg-[#fffdfa] p-3 sm:col-span-2">
          <p className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[0.08em] text-muted-foreground">
            <MapPin
              aria-hidden="true"
              className="size-3.5 text-brand-orange"
            />
            Shipping Information
          </p>
          <p className="mt-2 text-xs font-semibold leading-relaxed text-foreground">
            {formatShippingAddress(order.shippingAddress) || "No shipping address provided."}
          </p>
          {order.notes ? (
            <p className="mt-1.5 rounded-lg bg-secondary/70 px-2.5 py-2 text-[11px] leading-relaxed text-muted-foreground">
              <span className="font-extrabold text-brand-brown-dark">
                Order notes:
              </span>{" "}
              {order.notes}
            </p>
          ) : null}
        </div>

        <div className="rounded-xl border border-brand-border/75 bg-[#fffdfa] p-3 sm:col-span-2">
          <p className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[0.08em] text-muted-foreground">
            <CreditCard
              aria-hidden="true"
              className="size-3.5 text-brand-orange"
            />
            Payment Record
          </p>
          {payment ? (
            <div className="mt-2 grid grid-cols-2 gap-2 text-[11px] sm:grid-cols-4">
              <div>
                <p className="text-muted-foreground">Transaction ID</p>
                <p className="mt-0.5 break-all font-mono text-[10px] font-extrabold text-foreground">
                  {payment.transactionId ?? getId(payment)}
                </p>
              </div>
              <div>
                <p className="text-muted-foreground">Method</p>
                <p className="mt-0.5 font-extrabold capitalize text-foreground">
                  {payment.method ?? "stripe"}
                </p>
              </div>
              <div>
                <p className="text-muted-foreground">Amount</p>
                <p className="mt-0.5 font-extrabold text-foreground">
                  {formatPrice(payment.amount)}
                </p>
              </div>
              <div>
                <p className="text-muted-foreground">Payment Status</p>
                <div className="mt-1">
                  <AdminStatusBadge status={payment.status} />
                </div>
              </div>
              <div className="col-span-2 sm:col-span-4">
                <p className="flex items-center gap-1 text-[10px] text-muted-foreground">
                  <Clock aria-hidden="true" className="size-3" />
                  Recorded {formatDate(payment.createdAt)}
                </p>
              </div>
            </div>
          ) : (
            <p className="mt-2 text-[11px] text-muted-foreground">
              No payment record yet. The buyer has not completed checkout for
              this order.
            </p>
          )}
        </div>
      </div>

      <DialogFooter className="flex-wrap gap-2 sm:justify-between">
        <div>
          {processable ? (
            <Button
              type="button"
              variant="outline"
              onClick={onAction}
              className="h-9 gap-1.5 rounded-xl border-red-200 text-xs font-extrabold text-red-600 hover:bg-red-50"
            >
              {paid ? (
                <RotateCcw aria-hidden="true" className="size-3.5" />
              ) : (
                <X aria-hidden="true" className="size-3.5" />
              )}
              {paid ? "Issue Refund" : "Cancel Order"}
            </Button>
          ) : null}
        </div>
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
