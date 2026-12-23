"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  Clock,
  Package,
  PlusCircle,
  ShoppingBag,
  Store,
  Truck,
  Wallet,
} from "lucide-react";
import { toast } from "sonner";
import ConfirmDialog from "@/components/dashboard/ConfirmDialog";
import SellerListingMenu from "@/components/dashboard/seller/SellerListingMenu";
import SellerSalesChart, {
  type SellerSalesTrend,
} from "@/components/dashboard/seller/SellerSalesChart";
import {
  SellerAvatar,
  SellerPanelHeader,
  SellerStatCard,
  SellerStatusBadge,
  SellerThumb,
  sellerPanelClass,
  sellerViewAllLinkClass,
} from "@/components/dashboard/seller/SellerUi";
import ConditionBadge from "@/components/shared/ConditionBadge";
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
  getBuyerInfo,
  getListingCategoryName,
  isPendingShipment,
} from "@/lib/seller";
import {
  dashboardApi,
  getId,
  getOrderListingImage,
  getOrderListingTitle,
  type ApiCategory,
  type ApiListing,
  type ApiOrder,
} from "@/services/dashboardApi";

type SellerOverview = {
  totalListings: number;
  listingCounts: Record<string, number>;
  totalOrdersReceived: number;
  totalSalesRevenue: number;
  pendingShipments: number;
};

type SellerAnalytics = {
  overview: SellerOverview;
  monthlySalesTrends: SellerSalesTrend[];
  recentOrders: ApiOrder[];
};

const emptyOverview: SellerOverview = {
  totalListings: 0,
  listingCounts: {},
  totalOrdersReceived: 0,
  totalSalesRevenue: 0,
  pendingShipments: 0,
};

export default function SellerDashboardPage() {
  const [analytics, setAnalytics] = useState<SellerAnalytics | null>(null);
  const [orders, setOrders] = useState<ApiOrder[]>([]);
  const [ordersLoaded, setOrdersLoaded] = useState(false);
  const [listings, setListings] = useState<ApiListing[]>([]);
  const [categories, setCategories] = useState<ApiCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyShipId, setBusyShipId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ApiListing | null>(null);

  useEffect(() => {
    let active = true;

    Promise.allSettled([
      dashboardApi.getSellerAnalytics(),
      dashboardApi.getOrders("type=seller&limit=100"),
      dashboardApi.getMyListings(),
      dashboardApi.getCategories(),
    ]).then((results) => {
      if (!active) return;
      const [analyticsRes, ordersRes, listingsRes, categoriesRes] = results;

      if (analyticsRes.status === "fulfilled") {
        setAnalytics(analyticsRes.value);
      }
      if (ordersRes.status === "fulfilled") {
        setOrders(ordersRes.value);
        setOrdersLoaded(true);
      }
      if (listingsRes.status === "fulfilled") {
        setListings(listingsRes.value);
      }
      if (categoriesRes.status === "fulfilled") {
        setCategories(categoriesRes.value);
      }

      const failed = results.find((result) => result.status === "rejected");
      if (failed && failed.status === "rejected") {
        toast.error(
          failed.reason instanceof Error
            ? failed.reason.message
            : "Some dashboard data could not be loaded."
        );
      }
      setLoading(false);
    });

    return () => {
      active = false;
    };
  }, []);

  async function handleQuickShip(orderId: string) {
    setBusyShipId(orderId);
    try {
      await dashboardApi.markOrderShipped(orderId);
      setOrders((prev) =>
        prev.map((order) =>
          getId(order) === orderId
            ? { ...order, status: "shipped" }
            : order
        )
      );
      setAnalytics((prev) =>
        prev
          ? {
              ...prev,
              overview: {
                ...prev.overview,
                pendingShipments: Math.max(
                  0,
                  prev.overview.pendingShipments - 1
                ),
              },
            }
          : prev
      );
      toast.success("Order marked as shipped.");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not mark as shipped."
      );
    } finally {
      setBusyShipId(null);
    }
  }

  async function confirmDeleteListing() {
    if (!deleteTarget) return;
    const targetId = getId(deleteTarget);
    const previousStatus = deleteTarget.status;
    try {
      const result = await dashboardApi.deleteListing(targetId);
      if (result.archived) {
        setListings((prev) =>
          prev.map((item) =>
            getId(item) === targetId
              ? { ...item, status: "rejected", isFeatured: false }
              : item
          )
        );
        setAnalytics((prev) => {
          if (!prev) return prev;
          const counts = { ...prev.overview.listingCounts };
          counts[previousStatus] = Math.max(0, (counts[previousStatus] ?? 0) - 1);
          counts.rejected = (counts.rejected ?? 0) + 1;
          return { ...prev, overview: { ...prev.overview, listingCounts: counts } };
        });
        toast.success(
          "This listing has existing orders, so it was archived to keep order history intact."
        );
      } else {
        setListings((prev) => prev.filter((item) => getId(item) !== targetId));
        setAnalytics((prev) => {
          if (!prev) return prev;
          const counts = { ...prev.overview.listingCounts };
          counts[previousStatus] = Math.max(0, (counts[previousStatus] ?? 0) - 1);
          return {
            ...prev,
            overview: {
              ...prev.overview,
              totalListings: Math.max(0, prev.overview.totalListings - 1),
              listingCounts: counts,
            },
          };
        });
        toast.success("Listing deleted successfully.");
      }
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not delete listing."
      );
    } finally {
      setDeleteTarget(null);
    }
  }

  if (loading) {
    return (
      <div className="space-y-5" aria-label="Loading seller dashboard">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7">
          {Array.from({ length: 7 }).map((_, index) => (
            <div
              key={index}
              className="h-[104px] animate-pulse rounded-2xl border border-brand-border/60 bg-white/70"
            />
          ))}
        </div>
        <div className="grid gap-5 xl:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
          <div className="h-[340px] animate-pulse rounded-2xl border border-brand-border/60 bg-white/70" />
          <div className="h-[340px] animate-pulse rounded-2xl border border-brand-border/60 bg-white/70" />
        </div>
        <div className="grid gap-5 xl:grid-cols-2">
          <div className="h-[340px] animate-pulse rounded-2xl border border-brand-border/60 bg-white/70" />
          <div className="h-[340px] animate-pulse rounded-2xl border border-brand-border/60 bg-white/70" />
        </div>
      </div>
    );
  }

  const overview = analytics?.overview ?? emptyOverview;
  const counts = overview.listingCounts ?? {};
  const activeListings = (counts.active ?? 0) + (counts.approved ?? 0);
  const pendingListings = counts.pending ?? 0;
  const soldListings = counts.sold ?? 0;

  const pendingOrders = orders.filter(isPendingShipment);
  const recentOrders = (
    ordersLoaded ? orders.slice(0, 5) : (analytics?.recentOrders ?? [])
  ).slice(0, 5);
  const recentListings = listings.slice(0, 5);
  const pendingShipmentsValue = ordersLoaded
    ? pendingOrders.length
    : overview.pendingShipments;

  return (
    <div className="space-y-5">
      {/* Stats */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7">
        <SellerStatCard
          label="Total Listings"
          value={overview.totalListings}
          icon={Store}
          tone="amber"
        />
        <SellerStatCard
          label="Active Listings"
          value={activeListings}
          icon={CheckCircle2}
          tone="green"
        />
        <SellerStatCard
          label="Pending Listings"
          value={pendingListings}
          icon={Clock}
          tone="amber"
        />
        <SellerStatCard
          label="Sold Listings"
          value={soldListings}
          icon={Package}
          tone="gray"
        />
        <SellerStatCard
          label="Total Orders"
          value={overview.totalOrdersReceived}
          icon={ShoppingBag}
          tone="blue"
        />
        <SellerStatCard
          label="Sales Revenue"
          value={formatPrice(overview.totalSalesRevenue)}
          icon={Wallet}
          tone="amber"
        />
        <SellerStatCard
          label="Pending Shipments"
          value={pendingShipmentsValue}
          icon={Truck}
          tone="red"
        />
      </div>

      {/* Chart + pending shipments */}
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
        <SellerSalesChart data={analytics?.monthlySalesTrends ?? []} />

        <section className={sellerPanelClass}>
          <div className="p-5 sm:p-6">
            <SellerPanelHeader
              icon={Truck}
              title={`Pending Shipments (${pendingShipmentsValue})`}
              subtitle={
                pendingOrders.length > 0
                  ? "Paid orders ready to dispatch to buyers."
                  : "Paid orders waiting to be shipped will appear here."
              }
              action={
                <Link
                  href="/dashboard/seller/sales"
                  className={sellerViewAllLinkClass}
                >
                  View All
                  <ArrowRight aria-hidden="true" className="size-3.5" />
                </Link>
              }
            />

            <div className="mt-4 grid gap-2.5">
              {pendingOrders.length === 0 ? (
                <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-brand-border bg-[#fffaf4] px-5 py-8 text-center">
                  <span className="grid size-11 place-items-center rounded-full bg-secondary text-brand-brown-dark">
                    <Truck aria-hidden="true" className="size-5" />
                  </span>
                  <p className="mt-3 text-sm font-extrabold text-foreground">
                    All caught up!
                  </p>
                  <p className="mt-1 max-w-xs text-xs leading-relaxed text-muted-foreground">
                    There are no paid orders waiting for shipment right now.
                  </p>
                </div>
              ) : (
                pendingOrders.slice(0, 5).map((order) => {
                  const orderId = getId(order);
                  const buyer = getBuyerInfo(order);
                  const title = getOrderListingTitle(order);
                  return (
                    <div
                      key={orderId}
                      className="flex items-center gap-3 rounded-xl border border-brand-border/70 bg-[#fffdfa] p-2.5 transition-colors hover:border-brand-orange/45 sm:p-3"
                    >
                      <SellerThumb
                        src={getOrderListingImage(order)}
                        alt={title}
                        className="size-11"
                        icon={Package}
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[13px] font-bold text-foreground">
                          {title}
                        </p>
                        <p className="mt-0.5 truncate text-[11px] font-semibold text-muted-foreground">
                          #{orderId.slice(-8).toUpperCase()} • {buyer.name} •{" "}
                          {formatPrice(order.amount)}
                        </p>
                      </div>
                      <Button
                        type="button"
                        size="sm"
                        disabled={busyShipId === orderId}
                        onClick={() => void handleQuickShip(orderId)}
                        className="h-8 shrink-0 gap-1.5 rounded-lg bg-[#fdf0df] px-3 text-[11px] font-extrabold text-brand-brown-dark shadow-none hover:bg-[#fbe2c4]"
                      >
                        {busyShipId === orderId ? (
                          <Spinner className="size-3.5" />
                        ) : (
                          <Truck aria-hidden="true" className="size-3.5" />
                        )}
                        To Ship
                      </Button>
                      <Link
                        href="/dashboard/seller/sales"
                        aria-label={`View order ${orderId.slice(-8).toUpperCase()} in My Sales`}
                        className="grid size-7 shrink-0 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-secondary hover:text-brand-brown-dark"
                      >
                        <ChevronRight
                          aria-hidden="true"
                          className="size-4"
                        />
                      </Link>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </section>
      </div>

      {/* Listings + recent sales */}
      <div className="grid min-w-0 gap-5 min-[1500px]:grid-cols-2">
        <section className={`${sellerPanelClass} min-w-0`}>
          <div className="min-w-0 p-5 sm:p-6">
            <SellerPanelHeader
              icon={Store}
              title={`My Listings (${listings.length})`}
              action={
                <Link
                  href="/dashboard/seller/listings"
                  className={sellerViewAllLinkClass}
                >
                  View All
                  <ArrowRight aria-hidden="true" className="size-3.5" />
                </Link>
              }
            />

            <div className="mt-4 -mx-2 overflow-x-auto pb-1 sm:-mx-3">
              <Table>
                <TableHeader>
                  <TableRow className="border-brand-border/60 hover:bg-transparent">
                    <TableHead className="pl-2 text-[10px] font-extrabold uppercase tracking-[0.08em] text-muted-foreground sm:pl-3">
                      Product
                    </TableHead>
                    <TableHead className="hidden text-[10px] font-extrabold uppercase tracking-[0.08em] text-muted-foreground max-[1499px]:table-cell min-[1800px]:table-cell">
                      Category
                    </TableHead>
                    <TableHead className="text-[10px] font-extrabold uppercase tracking-[0.08em] text-muted-foreground">
                      Price
                    </TableHead>
                    <TableHead className="hidden text-[10px] font-extrabold uppercase tracking-[0.08em] text-muted-foreground max-[1499px]:table-cell min-[1800px]:table-cell">
                      Condition
                    </TableHead>
                    <TableHead className="text-[10px] font-extrabold uppercase tracking-[0.08em] text-muted-foreground">
                      Status
                    </TableHead>
                    <TableHead className="w-9 text-right text-[10px] font-extrabold uppercase tracking-[0.08em] text-muted-foreground">
                      <span className="sr-only">Actions</span>
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {recentListings.length === 0 ? (
                    <TableRow className="hover:bg-transparent">
                      <TableCell colSpan={6} className="py-8 text-center">
                        <p className="text-sm font-bold text-foreground">
                          No listings yet
                        </p>
                        <p className="mt-1 text-xs text-muted-foreground">
                          Post your first item to start selling.
                        </p>
                        <Button
                          asChild
                          size="sm"
                          className="mt-3 h-9 gap-1.5 rounded-xl bg-brand-brown-dark px-4 text-xs font-bold text-white hover:bg-[#5c2c06]"
                        >
                          <Link href="/dashboard/seller/listings/create">
                            <PlusCircle
                              aria-hidden="true"
                              className="size-3.5"
                            />
                            Create Listing
                          </Link>
                        </Button>
                      </TableCell>
                    </TableRow>
                  ) : (
                    recentListings.map((listing) => {
                      const listingId = getId(listing);
                      const title = listing.title;
                      return (
                        <TableRow
                          key={listingId}
                          className="border-brand-border/50 hover:bg-[#fffaf4]"
                        >
                          <TableCell className="py-2.5 pl-2 sm:pl-3">
                            <div className="flex min-w-[150px] items-center gap-2.5">
                              <SellerThumb
                                src={listing.images?.[0]}
                                alt={title}
                                className="size-10"
                                icon={Package}
                              />
                              <div className="min-w-0">
                                <p className="max-w-[160px] truncate text-[13px] font-bold text-foreground">
                                  {title}
                                </p>
                                <p className="mt-0.5 max-w-[150px] truncate text-[11px] text-muted-foreground">
                                  {listing.location || "Location not set"}
                                </p>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell className="hidden max-[1499px]:table-cell min-[1800px]:table-cell">
                            <span className="inline-flex whitespace-nowrap rounded-full border border-brand-border bg-secondary px-2.5 py-1 text-[0.66rem] font-bold text-brand-brown-dark">
                              {getListingCategoryName(listing, categories)}
                            </span>
                          </TableCell>
                          <TableCell className="whitespace-nowrap text-[13px] font-extrabold text-foreground">
                            {formatPrice(listing.price)}
                          </TableCell>
                          <TableCell className="hidden max-[1499px]:table-cell min-[1800px]:table-cell">
                            <ConditionBadge condition={listing.condition} />
                          </TableCell>
                          <TableCell>
                            <SellerStatusBadge status={listing.status} />
                          </TableCell>
                          <TableCell className="pr-2 text-right sm:pr-3">
                            <SellerListingMenu
                              listing={listing}
                              onDelete={setDeleteTarget}
                            />
                          </TableCell>
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            </div>
          </div>
        </section>

        <section className={`${sellerPanelClass} min-w-0`}>
          <div className="min-w-0 p-5 sm:p-6">
            <SellerPanelHeader
              icon={ShoppingBag}
              title="Recent Sales / Orders"
              action={
                <Link
                  href="/dashboard/seller/sales"
                  className={sellerViewAllLinkClass}
                >
                  View All
                  <ArrowRight aria-hidden="true" className="size-3.5" />
                </Link>
              }
            />

            <div className="mt-4 -mx-2 overflow-x-auto pb-1 sm:-mx-3">
              <Table>
                <TableHeader>
                  <TableRow className="border-brand-border/60 hover:bg-transparent">
                    <TableHead className="pl-2 text-[10px] font-extrabold uppercase tracking-[0.08em] text-muted-foreground sm:pl-3">
                      Order ID
                    </TableHead>
                    <TableHead className="text-[10px] font-extrabold uppercase tracking-[0.08em] text-muted-foreground">
                      Buyer
                    </TableHead>
                    <TableHead className="text-[10px] font-extrabold uppercase tracking-[0.08em] text-muted-foreground">
                      Amount
                    </TableHead>
                    <TableHead className="text-[10px] font-extrabold uppercase tracking-[0.08em] text-muted-foreground">
                      Payment
                    </TableHead>
                    <TableHead className="hidden text-[10px] font-extrabold uppercase tracking-[0.08em] text-muted-foreground md:table-cell">
                      Status
                    </TableHead>
                    <TableHead className="hidden text-[10px] font-extrabold uppercase tracking-[0.08em] text-muted-foreground max-[1499px]:table-cell min-[1800px]:table-cell">
                      Date
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {recentOrders.length === 0 ? (
                    <TableRow className="hover:bg-transparent">
                      <TableCell
                        colSpan={6}
                        className="py-8 text-center text-sm text-muted-foreground"
                      >
                        No sales orders received yet.
                      </TableCell>
                    </TableRow>
                  ) : (
                    recentOrders.map((order) => {
                      const orderId = getId(order);
                      const buyer = getBuyerInfo(order);
                      return (
                        <TableRow
                          key={orderId}
                          className="border-brand-border/50 hover:bg-[#fffaf4]"
                        >
                          <TableCell className="whitespace-nowrap py-2.5 pl-2 font-mono text-[11px] font-bold text-foreground sm:pl-3">
                            #{orderId.slice(-8).toUpperCase()}
                          </TableCell>
                          <TableCell>
                            <div className="flex min-w-[100px] items-center gap-2">
                              <SellerAvatar
                                src={buyer.avatar}
                                name={buyer.name}
                                className="size-7 text-[9px]"
                              />
                              <div className="min-w-0">
                                <p className="max-w-[95px] truncate text-[12px] font-bold text-foreground">
                                  {buyer.name}
                                </p>
                                {buyer.email ? (
                                  <p className="max-w-[100px] truncate text-[10px] text-muted-foreground">
                                    {buyer.email}
                                  </p>
                                ) : null}
                              </div>
                            </div>
                          </TableCell>
                          <TableCell className="whitespace-nowrap text-[13px] font-extrabold text-foreground">
                            {formatPrice(order.amount)}
                          </TableCell>
                          <TableCell>
                            <SellerStatusBadge
                              status={order.paymentStatus}
                            />
                          </TableCell>
                          <TableCell className="hidden md:table-cell">
                            <SellerStatusBadge status={order.status} />
                          </TableCell>
                          <TableCell className="hidden whitespace-nowrap text-[11px] text-muted-foreground max-[1499px]:table-cell min-[1800px]:table-cell">
                            {formatDate(order.createdAt)}
                          </TableCell>
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            </div>
          </div>
        </section>
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Delete this listing?"
        description="This listing will be removed from your store. If it has existing orders, it will be archived instead so historical order records stay intact."
        confirmLabel="Delete Listing"
        destructive
        onConfirm={() => void confirmDeleteListing()}
      />
    </div>
  );
}
