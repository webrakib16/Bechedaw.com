"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Package,
  ReceiptText,
  RefreshCw,
  Search,
  ShoppingBag,
  X,
} from "lucide-react";
import { toast } from "sonner";
import {
  SellerAvatar,
  SellerErrorState,
  SellerPanelHeader,
  SellerStatusBadge,
  SellerThumb,
  sellerInputClass,
  sellerPanelClass,
} from "@/components/dashboard/seller/SellerUi";
import EmptyState from "@/components/shared/EmptyState";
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
import { getSellerInfo } from "@/lib/seller";
import { cn } from "@/lib/utils";
import {
  dashboardApi,
  getId,
  getOrderListingId,
  getOrderListingImage,
  getOrderListingTitle,
  type ApiOrder,
} from "@/services/dashboardApi";

type PurchaseFilter = "all" | "pending" | "to-deliver" | "delivered" | "closed";

const PURCHASE_FILTERS: { value: PurchaseFilter; label: string }[] = [
  { value: "all", label: "All Purchases" },
  { value: "pending", label: "Processing" },
  { value: "to-deliver", label: "To Deliver" },
  { value: "delivered", label: "Delivered" },
  { value: "closed", label: "Cancelled / Refunded" },
];

function matchesPurchaseFilter(order: ApiOrder, filter: PurchaseFilter) {
  switch (filter) {
    case "pending":
      return order.status === "pending" || order.status === "confirmed";
    case "to-deliver":
      return order.status === "shipped";
    case "delivered":
      return order.status === "delivered";
    case "closed":
      return order.status === "cancelled" || order.status === "refunded";
    default:
      return true;
  }
}

function PurchasesLoadingSkeleton() {
  return (
    <div
      className={`${sellerPanelClass} p-4 sm:p-5`}
      aria-label="Loading purchases"
    >
      <div className="flex flex-wrap gap-2">
        {Array.from({ length: 5 }).map((_, index) => (
          <div
            key={index}
            className="h-8 w-24 animate-pulse rounded-full bg-secondary"
          />
        ))}
      </div>
      <div className="mt-6 space-y-4">
        {Array.from({ length: 5 }).map((_, index) => (
          <div key={index} className="flex items-center gap-4">
            <div className="size-10 animate-pulse rounded-xl bg-secondary" />
            <div className="flex-1 space-y-2">
              <div className="h-3 w-2/5 animate-pulse rounded bg-secondary" />
              <div className="h-2.5 w-1/4 animate-pulse rounded bg-secondary" />
            </div>
            <div className="h-6 w-20 animate-pulse rounded-full bg-secondary" />
            <div className="h-8 w-20 animate-pulse rounded-lg bg-secondary" />
          </div>
        ))}
      </div>
    </div>
  );
}

export default function SellerPurchasesPage() {
  const [purchases, setPurchases] = useState<ApiOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [filter, setFilter] = useState<PurchaseFilter>("all");
  const [search, setSearch] = useState("");

  useEffect(() => {
    let active = true;

    dashboardApi
      .getOrders("type=buyer&limit=100")
      .then((data) => {
        if (active) setPurchases(data);
      })
      .catch((cause) => {
        if (!active) return;
        const message =
          cause instanceof Error
            ? cause.message
            : "Could not load your purchases.";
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

  function refreshPurchases() {
    setLoading(true);
    setError(null);
    setReloadKey((key) => key + 1);
  }

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return purchases.filter((order) => {
      if (!matchesPurchaseFilter(order, filter)) return false;
      if (!query) return true;
      const seller = getSellerInfo(order);
      return (
        getId(order).toLowerCase().includes(query) ||
        getOrderListingTitle(order).toLowerCase().includes(query) ||
        seller.name.toLowerCase().includes(query) ||
        (seller.email ?? "").toLowerCase().includes(query)
      );
    });
  }, [purchases, filter, search]);

  const hasActiveFilters = filter !== "all" || search.trim().length > 0;

  function clearFilters() {
    setFilter("all");
    setSearch("");
  }

  if (loading) {
    return <PurchasesLoadingSkeleton />;
  }

  if (error) {
    return (
      <SellerErrorState
        title="Could not load your purchases"
        message={error}
        onRetry={refreshPurchases}
      />
    );
  }

  if (purchases.length === 0) {
    return (
      <EmptyState
        icon={ShoppingBag}
        title="No purchases yet"
        description="Items you buy from other sellers on Bechedaw.com will appear here. You'll be able to track delivery and leave reviews."
        actionLabel="Browse Listings"
        actionHref="/browse"
      />
    );
  }

  return (
    <div className="space-y-4">
      <section className={`${sellerPanelClass} overflow-hidden`}>
        <div className="border-b border-brand-border/70 p-4 sm:p-5">
          <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
            <SellerPanelHeader
              icon={ShoppingBag}
              title="My Purchases"
              subtitle="Orders you placed as a buyer on Bechedaw.com. View details, mark delivery and leave reviews."
            />
            <Button
              type="button"
              variant="outline"
              onClick={refreshPurchases}
              className="h-9 w-fit shrink-0 gap-1.5 rounded-xl border-brand-border bg-white px-3.5 text-xs font-bold text-brand-brown-dark hover:border-brand-orange/50 hover:bg-[#fff5e8]"
            >
              <RefreshCw aria-hidden="true" className="size-3.5" />
              Refresh
            </Button>
          </div>

          <div className="mt-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div
              role="group"
              aria-label="Filter purchases by status"
              className="flex flex-wrap items-center gap-1.5"
            >
              {PURCHASE_FILTERS.map((option) => {
                const active = filter === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setFilter(option.value)}
                    aria-pressed={active}
                    className={cn(
                      "cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-extrabold transition-colors",
                      active
                        ? "border-brand-brown-dark bg-brand-brown-dark text-white"
                        : "border-brand-border bg-white text-brand-brown-dark hover:border-brand-orange/50 hover:bg-[#fff5e8]"
                    )}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>

            <div className="relative w-full lg:w-64">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground/80"
              />
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search order, item, seller..."
                aria-label="Search purchases"
                className={cn(sellerInputClass, "h-10 pl-9 pr-9")}
              />
              {search ? (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  aria-label="Clear purchase search"
                  className="absolute right-3 top-1/2 grid size-5 -translate-y-1/2 cursor-pointer place-items-center rounded-full text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                >
                  <X aria-hidden="true" className="size-3.5" />
                </button>
              ) : null}
            </div>
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-5 py-14 text-center">
            <span className="grid size-12 place-items-center rounded-2xl bg-secondary text-brand-brown-dark">
              <Search aria-hidden="true" className="size-5" />
            </span>
            <p className="mt-3 text-sm font-extrabold text-foreground">
              No purchases match your filters
            </p>
            <p className="mt-1 max-w-xs text-xs leading-relaxed text-muted-foreground">
              Try a different search term or clear the filters to see all of
              your purchases.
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
            {/* Desktop table */}
            <div className="hidden lg:block">
              <Table>
                <TableHeader>
                  <TableRow className="border-brand-border/60 hover:bg-transparent">
                    <TableHead className="pl-5 text-[10px] font-extrabold uppercase tracking-[0.08em] text-muted-foreground">
                      Order
                    </TableHead>
                    <TableHead className="text-[10px] font-extrabold uppercase tracking-[0.08em] text-muted-foreground">
                      Item
                    </TableHead>
                    <TableHead className="text-[10px] font-extrabold uppercase tracking-[0.08em] text-muted-foreground">
                      Seller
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
                      Details
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.map((order) => {
                    const orderId = getId(order);
                    const seller = getSellerInfo(order);
                    const title = getOrderListingTitle(order);
                    const listingId = getOrderListingId(order);
                    return (
                      <TableRow
                        key={orderId}
                        className="border-brand-border/50 hover:bg-[#fffaf4]"
                      >
                        <TableCell className="py-3 pl-5 align-top">
                          <p className="whitespace-nowrap font-mono text-[11px] font-bold text-foreground">
                            #{orderId.slice(-8).toUpperCase()}
                          </p>
                          <p className="mt-1 whitespace-nowrap text-[10.5px] text-muted-foreground">
                            {formatDate(order.createdAt)}
                          </p>
                        </TableCell>
                        <TableCell className="align-top">
                          <div className="flex max-w-[280px] min-w-[190px] items-center gap-2.5">
                            <SellerThumb
                              src={getOrderListingImage(order)}
                              alt={title}
                              className="size-10"
                              icon={Package}
                            />
                            <div className="min-w-0">
                              {listingId ? (
                                <Link
                                  href={`/listings/${listingId}`}
                                  className="line-clamp-2 text-[12px] font-bold leading-snug text-foreground transition-colors hover:text-brand-orange"
                                >
                                  {title}
                                </Link>
                              ) : (
                                <p className="line-clamp-2 text-[12px] font-bold leading-snug text-foreground">
                                  {title}
                                </p>
                              )}
                              <p className="mt-0.5 text-[10.5px] text-muted-foreground">
                                Qty 1
                              </p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="align-top">
                          <div className="flex max-w-[200px] min-w-[130px] items-start gap-2">
                            <SellerAvatar
                              src={seller.avatar}
                              name={seller.name}
                              className="size-8 text-[10px]"
                            />
                            <div className="min-w-0">
                              <p className="truncate text-[12px] font-bold text-foreground">
                                {seller.name}
                              </p>
                              {seller.email ? (
                                <p className="truncate text-[10.5px] text-muted-foreground">
                                  {seller.email}
                                </p>
                              ) : null}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="whitespace-nowrap align-top text-[13px] font-extrabold text-foreground">
                          {formatPrice(order.amount)}
                        </TableCell>
                        <TableCell className="align-top">
                          <SellerStatusBadge status={order.paymentStatus} />
                        </TableCell>
                        <TableCell className="align-top">
                          <SellerStatusBadge status={order.status} />
                        </TableCell>
                        <TableCell className="pr-5 text-right align-top">
                          <Button
                            asChild
                            size="sm"
                            variant="outline"
                            className="h-8 gap-1.5 rounded-lg border-brand-border bg-white px-3 text-[11px] font-extrabold text-brand-brown-dark hover:border-brand-orange/60 hover:bg-[#fff5e8]"
                          >
                            <Link
                              href={`/dashboard/seller/purchases/${orderId}`}
                            >
                              <ReceiptText
                                aria-hidden="true"
                                className="size-3.5"
                              />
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

            {/* Mobile / tablet cards */}
            <div className="grid gap-3 p-4 sm:grid-cols-2 lg:hidden">
              {filtered.map((order) => {
                const orderId = getId(order);
                const seller = getSellerInfo(order);
                const title = getOrderListingTitle(order);
                const listingId = getOrderListingId(order);
                return (
                  <article
                    key={orderId}
                    className="rounded-2xl border border-brand-border/75 bg-[#fffdfa] p-3.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex min-w-0 items-start gap-2.5">
                        <SellerThumb
                          src={getOrderListingImage(order)}
                          alt={title}
                          className="size-12 rounded-2xl"
                          icon={Package}
                        />
                        <div className="min-w-0">
                          {listingId ? (
                            <Link
                              href={`/listings/${listingId}`}
                              className="line-clamp-2 text-[12px] font-extrabold leading-snug text-foreground hover:text-brand-orange"
                            >
                              {title}
                            </Link>
                          ) : (
                            <p className="line-clamp-2 text-[12px] font-extrabold leading-snug text-foreground">
                              {title}
                            </p>
                          )}
                          <p className="mt-1 text-[13px] font-extrabold text-brand-brown-dark">
                            {formatPrice(order.amount)}
                          </p>
                        </div>
                      </div>
                      <p className="whitespace-nowrap font-mono text-[10px] font-bold text-muted-foreground">
                        #{orderId.slice(-8).toUpperCase()}
                      </p>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center gap-1.5">
                      <SellerStatusBadge status={order.paymentStatus} />
                      <SellerStatusBadge status={order.status} />
                    </div>

                    <div className="mt-3 flex items-center gap-2 rounded-xl border border-brand-border/60 bg-white p-2">
                      <SellerAvatar
                        src={seller.avatar}
                        name={seller.name}
                        className="size-8 text-[10px]"
                      />
                      <div className="min-w-0">
                        <p className="truncate text-[12px] font-bold text-foreground">
                          {seller.name}
                        </p>
                        <p className="truncate text-[10.5px] text-muted-foreground">
                          Seller
                        </p>
                      </div>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-brand-border/60 pt-3">
                      <span className="text-[11px] text-muted-foreground">
                        {formatDate(order.createdAt)}
                      </span>
                      <Button
                        asChild
                        size="sm"
                        variant="outline"
                        className="h-8 gap-1.5 rounded-lg border-brand-border bg-white px-3 text-[11px] font-extrabold text-brand-brown-dark hover:border-brand-orange/60 hover:bg-[#fff5e8]"
                      >
                        <Link href={`/dashboard/seller/purchases/${orderId}`}>
                          <ReceiptText
                            aria-hidden="true"
                            className="size-3.5"
                          />
                          View Details
                        </Link>
                      </Button>
                    </div>
                  </article>
                );
              })}
            </div>
          </>
        )}
      </section>
    </div>
  );
}
