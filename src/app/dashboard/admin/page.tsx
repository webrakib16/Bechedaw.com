"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  FolderKanban,
  Package,
  RefreshCw,
  ShieldCheck,
  ShoppingBag,
  Store,
  Users,
  Wallet,
} from "lucide-react";
import { toast } from "sonner";
import ConfirmDialog from "@/components/dashboard/ConfirmDialog";
import AdminTrendChart, {
  compactCount,
  compactTaka,
} from "@/components/dashboard/admin/AdminTrendChart";
import {
  AdminAvatar,
  AdminErrorState,
  AdminPanelHeader,
  AdminStatCard,
  AdminStatusBadge,
  AdminThumb,
  adminPanelClass,
  adminViewAllLinkClass,
} from "@/components/dashboard/admin/AdminUi";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { openBechedawAssistant } from "@/lib/assistant";
import { formatDate, formatPrice } from "@/lib/format";
import { getBuyerInfo } from "@/lib/seller";
import {
  dashboardApi,
  getId,
  getOrderListingImage,
  getOrderListingTitle,
  type AdminAnalytics,
  type ApiOrder,
  type ApiSellerApplication,
} from "@/services/dashboardApi";

type Decision = {
  app: ApiSellerApplication;
  status: "approved" | "rejected";
};

function AdminOverviewLoading() {
  return (
    <div className="space-y-5" aria-label="Loading admin dashboard">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        {Array.from({ length: 5 }).map((_, index) => (
          <div
            key={index}
            className="h-[116px] animate-pulse rounded-2xl border border-brand-border/60 bg-white/70"
          />
        ))}
      </div>
      <div className="grid gap-5 min-[1500px]:grid-cols-2">
        <div className="h-[340px] animate-pulse rounded-2xl border border-brand-border/60 bg-white/70" />
        <div className="h-[340px] animate-pulse rounded-2xl border border-brand-border/60 bg-white/70" />
      </div>
      <div className="grid gap-5 xl:grid-cols-[1.35fr_1fr]">
        <div className="h-[320px] animate-pulse rounded-2xl border border-brand-border/60 bg-white/70" />
        <div className="grid gap-5">
          <div className="h-[150px] animate-pulse rounded-2xl border border-brand-border/60 bg-white/70" />
          <div className="h-[150px] animate-pulse rounded-2xl border border-brand-border/60 bg-white/70" />
        </div>
      </div>
    </div>
  );
}

export default function AdminDashboardPage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [analytics, setAnalytics] = useState<AdminAnalytics | null>(null);
  const [pendingApps, setPendingApps] = useState<ApiSellerApplication[]>([]);
  const [recentOrders, setRecentOrders] = useState<ApiOrder[]>([]);
  const [orderMetric, setOrderMetric] = useState<"revenue" | "orders">(
    "revenue"
  );
  const [decision, setDecision] = useState<Decision | null>(null);
  const [busyDecision, setBusyDecision] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;

    dashboardApi
      .getAdminAnalytics()
      .then(async (analyticsRes) => {
        const [appsRes, ordersRes] = await Promise.allSettled([
          dashboardApi.getSellerApplications("pending"),
          dashboardApi.getOrders("type=all&limit=6"),
        ]);
        if (!active) return;

        setAnalytics(analyticsRes);
        setPendingApps(appsRes.status === "fulfilled" ? appsRes.value : []);
        setRecentOrders(
          ordersRes.status === "fulfilled" ? ordersRes.value : []
        );
        setError(null);
      })
      .catch((err) => {
        if (!active) return;
        const message =
          err instanceof Error
            ? err.message
            : "Could not load admin analytics.";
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

  const overview = analytics?.overview;
  const counts = overview?.listingStatusCounts ?? {};
  const activeListings = (counts.approved ?? 0) + (counts.active ?? 0);
  const pendingListings = counts.pending ?? 0;
  const soldListings = counts.sold ?? 0;
  const rejectedListings = counts.rejected ?? 0;

  const revenuePoints = useMemo(
    () =>
      (analytics?.monthlyOrderRevenueTrends ?? []).map((item) => ({
        year: item.year,
        month: item.month,
        value: orderMetric === "revenue" ? item.revenue : item.orders,
        secondary:
          orderMetric === "revenue"
            ? `${item.orders} order${item.orders === 1 ? "" : "s"}`
            : formatPrice(item.revenue),
      })),
    [analytics?.monthlyOrderRevenueTrends, orderMetric]
  );

  const listingPoints = useMemo(
    () =>
      (analytics?.monthlyListingTrends ?? []).map((item) => ({
        year: item.year,
        month: item.month,
        value: item.listings,
        secondary: `${item.listings} listing${item.listings === 1 ? "" : "s"}`,
      })),
    [analytics?.monthlyListingTrends]
  );

  const statusMix = [
    {
      label: "Active",
      value: activeListings,
      barClass: "bg-emerald-500",
      chipClass: "bg-emerald-50 text-emerald-700",
    },
    {
      label: "Pending",
      value: pendingListings,
      barClass: "bg-amber-500",
      chipClass: "bg-amber-50 text-amber-800",
    },
    {
      label: "Sold",
      value: soldListings,
      barClass: "bg-brand-brown-dark",
      chipClass: "bg-secondary text-brand-brown-dark",
    },
    {
      label: "Rejected",
      value: rejectedListings,
      barClass: "bg-red-400",
      chipClass: "bg-red-50 text-red-600",
    },
  ];

  const popularCategories = analytics?.popularCategories ?? [];
  const topSellers = analytics?.topSellers ?? [];

  async function confirmDecision() {
    if (!decision) return;
    const appId = getId(decision.app);
    const userId = getId(decision.app.user) || String(decision.app.userId);
    const nextStatus = decision.status;
    setBusyDecision(true);
    try {
      if (nextStatus === "approved") {
        await dashboardApi.approveSeller(userId);
      } else {
        await dashboardApi.rejectSeller(userId);
      }
      setPendingApps((prev) =>
        prev.filter((item) => getId(item) !== appId)
      );
      setAnalytics((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          overview: {
            ...prev.overview,
            pendingSellers: Math.max(0, prev.overview.pendingSellers - 1),
            approvedSellers:
              prev.overview.approvedSellers +
              (nextStatus === "approved" ? 1 : 0),
            rejectedSellers:
              prev.overview.rejectedSellers +
              (nextStatus === "rejected" ? 1 : 0),
          },
        };
      });
      toast.success(`Seller application ${nextStatus}.`);
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : "Could not update seller application."
      );
    } finally {
      setBusyDecision(false);
      setDecision(null);
    }
  }

  function askAiForInsights() {
    if (!overview) return;
    openBechedawAssistant(
      `I'm the admin of Bechedaw.com. Here is my live platform snapshot: ${overview.totalUsers} total users, ${overview.totalSellers} sellers (${overview.pendingSellers} pending approval, ${overview.approvedSellers} approved), ${overview.totalListings} listings (${activeListings} active, ${pendingListings} pending review, ${soldListings} sold, ${rejectedListings} rejected), ${overview.totalOrders} orders (${overview.paidOrders} paid), and ${formatPrice(overview.totalRevenue)} in verified revenue. Give me 4 concise, practical recommendations to grow trust and sales on the marketplace.`
    );
  }

  if (loading) {
    return <AdminOverviewLoading />;
  }

  if (error || !analytics || !overview) {
    return (
      <AdminErrorState
        title="Could not load platform analytics"
        message={error ?? "Admin analytics are unavailable right now."}
        onRetry={retryLoad}
      />
    );
  }

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="inline-flex items-center gap-2 rounded-full border border-brand-border/80 bg-[#fff7ee] px-3.5 py-1.5 text-[11px] font-extrabold text-brand-brown-dark">
          <span
            aria-hidden="true"
            className="size-1.5 rounded-full bg-brand-orange"
          />
          Live MongoDB aggregation analytics
        </span>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={askAiForInsights}
            className="h-9 gap-2 rounded-xl border-brand-orange/35 bg-[#fff7ee] pl-2 pr-3.5 text-xs font-extrabold text-brand-brown-dark hover:bg-[#ffeed8]"
          >
            <span className="relative block size-5 shrink-0 overflow-hidden rounded-full bg-white ring-1 ring-brand-orange/30">
              <Image
                src="/images/ai-mascot.png"
                alt=""
                fill
                sizes="20px"
                className="object-cover object-[50%_28%] scale-[1.22]"
              />
            </span>
            Ask AI for Insights
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={retryLoad}
            className="h-9 gap-1.5 rounded-xl border-brand-border bg-white px-3.5 text-xs font-extrabold"
          >
            <RefreshCw aria-hidden="true" className="size-3.5" />
            Refresh
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        <AdminStatCard
          label="Total Users"
          value={overview.totalUsers}
          icon={Users}
          tone="blue"
          hint={`${overview.totalSellers} seller accounts`}
        />
        <AdminStatCard
          label="Total Sellers"
          value={overview.totalSellers}
          icon={ShieldCheck}
          tone="amber"
          hint={`${overview.pendingSellers} pending • ${overview.approvedSellers} approved`}
        />
        <AdminStatCard
          label="Total Listings"
          value={overview.totalListings}
          icon={Store}
          tone="green"
          hint={`${activeListings} active • ${pendingListings} pending • ${soldListings} sold`}
        />
        <AdminStatCard
          label="Total Orders"
          value={overview.totalOrders}
          icon={ShoppingBag}
          tone="blue"
          hint={`${overview.paidOrders} paid orders`}
        />
        <AdminStatCard
          label="Total Revenue"
          value={formatPrice(overview.totalRevenue)}
          icon={Wallet}
          tone="amber"
          hint="From paid orders"
        />
      </div>

      {/* Charts */}
      <div className="grid min-w-0 gap-5 min-[1500px]:grid-cols-2">
        <AdminTrendChart
          title="Monthly Order Trend"
          subtitle="Revenue and order volume across the last 12 months"
          data={revenuePoints}
          formatValue={(value) =>
            orderMetric === "revenue"
              ? formatPrice(value)
              : `${value} order${value === 1 ? "" : "s"}`
          }
          formatAxis={orderMetric === "revenue" ? compactTaka : compactCount}
          emptyTitle="No orders in this period"
          emptyDescription="Order and revenue trends will appear once buyers start purchasing listings."
          action={
            <select
              aria-label="Order trend metric"
              value={orderMetric}
              onChange={(event) =>
                setOrderMetric(
                  event.target.value === "orders" ? "orders" : "revenue"
                )
              }
              className="h-9 cursor-pointer rounded-xl border border-brand-border bg-white px-3 text-xs font-bold text-foreground outline-none transition-colors focus:border-brand-brown focus:ring-2 focus:ring-brand-orange/20"
            >
              <option value="revenue">Revenue</option>
              <option value="orders">Orders</option>
            </select>
          }
        />
        <AdminTrendChart
          title="Monthly Listing Trend"
          subtitle="New listings submitted to the marketplace each month"
          data={listingPoints}
          formatValue={(value) =>
            `${value} listing${value === 1 ? "" : "s"}`
          }
          formatAxis={compactCount}
          emptyTitle="No listings in this period"
          emptyDescription="New listing trends will appear as sellers post items for review."
        />
      </div>

      {/* Pending applications + status mix / categories */}
      <div className="grid min-w-0 gap-5 xl:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
        <section className={`${adminPanelClass} min-w-0`}>
          <div className="min-w-0 p-5 sm:p-6">
            <AdminPanelHeader
              icon={Clock}
              title={`Pending Seller Applications (${pendingApps.length})`}
              subtitle="Review new seller requests and approve or reject them."
              action={
                <Link
                  href="/dashboard/admin/sellers"
                  className={adminViewAllLinkClass}
                >
                  Manage Sellers
                  <ArrowRight aria-hidden="true" className="size-3.5" />
                </Link>
              }
            />

            {pendingApps.length === 0 ? (
              <div className="mt-4 flex flex-col items-center justify-center rounded-xl border border-dashed border-brand-border bg-[#fffaf4] px-5 py-9 text-center">
                <span className="grid size-11 place-items-center rounded-full bg-secondary text-brand-brown-dark">
                  <ShieldCheck aria-hidden="true" className="size-5" />
                </span>
                <p className="mt-3 text-sm font-extrabold text-foreground">
                  No pending applications
                </p>
                <p className="mt-1 max-w-xs text-xs leading-relaxed text-muted-foreground">
                  New seller applications will show up here for your review.
                </p>
              </div>
            ) : (
              <>
                <div className="mt-4 hidden overflow-x-auto -mx-2 pb-1 sm:-mx-3 md:block">
                  <Table className="min-w-[620px]">
                    <TableHeader>
                      <TableRow className="border-brand-border/60 hover:bg-transparent">
                        <TableHead className="pl-3 text-[10px] font-extrabold uppercase tracking-[0.08em] text-muted-foreground">
                          Applicant
                        </TableHead>
                        <TableHead className="text-[10px] font-extrabold uppercase tracking-[0.08em] text-muted-foreground">
                          Business
                        </TableHead>
                        <TableHead className="text-[10px] font-extrabold uppercase tracking-[0.08em] text-muted-foreground">
                          Submitted
                        </TableHead>
                        <TableHead className="pr-3 text-right text-[10px] font-extrabold uppercase tracking-[0.08em] text-muted-foreground">
                          Decision
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {pendingApps.slice(0, 5).map((app) => {
                        const appId = getId(app);
                        const applicant = app.user;
                        const name = applicant?.name ?? "Applicant";
                        return (
                          <TableRow
                            key={appId}
                            className="border-brand-border/50 hover:bg-[#fffaf4]"
                          >
                            <TableCell className="py-3 pl-3">
                              <div className="flex min-w-[150px] items-center gap-2.5">
                                <AdminAvatar
                                  src={applicant?.avatar || applicant?.profileImage}
                                  name={name}
                                  className="size-9 text-[11px]"
                                />
                                <div className="min-w-0">
                                  <p className="max-w-[170px] truncate text-[13px] font-bold text-foreground">
                                    {name}
                                  </p>
                                  <p className="max-w-[170px] truncate text-[11px] text-muted-foreground">
                                    {applicant?.email ?? "—"}
                                  </p>
                                </div>
                              </div>
                            </TableCell>
                            <TableCell>
                              <p className="max-w-[170px] truncate text-[12px] font-bold text-foreground">
                                {app.businessName}
                              </p>
                              <p className="max-w-[170px] truncate text-[11px] text-muted-foreground">
                                {app.nidOrDocument || "No document provided"}
                              </p>
                            </TableCell>
                            <TableCell className="whitespace-nowrap text-[11px] text-muted-foreground">
                              {formatDate(app.createdAt)}
                            </TableCell>
                            <TableCell className="pr-3 text-right">
                              <div className="inline-flex gap-1.5">
                                <Button
                                  type="button"
                                  size="sm"
                                  onClick={() =>
                                    setDecision({ app, status: "approved" })
                                  }
                                  className="h-8 rounded-lg bg-emerald-600 px-2.5 text-[11px] font-extrabold text-white hover:bg-emerald-700"
                                >
                                  Approve
                                </Button>
                                <Button
                                  type="button"
                                  size="sm"
                                  variant="outline"
                                  onClick={() =>
                                    setDecision({ app, status: "rejected" })
                                  }
                                  className="h-8 rounded-lg border-red-200 px-2.5 text-[11px] font-extrabold text-red-600 hover:bg-red-50"
                                >
                                  Reject
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </div>

                <div className="mt-4 grid gap-2.5 md:hidden">
                  {pendingApps.slice(0, 5).map((app) => {
                    const appId = getId(app);
                    const applicant = app.user;
                    const name = applicant?.name ?? "Applicant";
                    return (
                      <article
                        key={appId}
                        className="rounded-xl border border-brand-border/75 bg-[#fffdfa] p-3"
                      >
                        <div className="flex items-start gap-2.5">
                          <AdminAvatar
                            src={applicant?.avatar || applicant?.profileImage}
                            name={name}
                            className="size-9 text-[11px]"
                          />
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-[13px] font-bold text-foreground">
                              {name}
                            </p>
                            <p className="truncate text-[11px] text-muted-foreground">
                              {applicant?.email ?? "—"}
                            </p>
                          </div>
                          <span className="shrink-0 text-[10px] font-semibold text-muted-foreground">
                            {formatDate(app.createdAt)}
                          </span>
                        </div>
                        <div className="mt-2.5 rounded-lg bg-secondary/70 px-2.5 py-2 text-[11px]">
                          <p className="font-bold text-brand-brown-dark">
                            {app.businessName}
                          </p>
                          <p className="mt-0.5 truncate text-muted-foreground">
                            Doc: {app.nidOrDocument || "—"}
                          </p>
                        </div>
                        <div className="mt-2.5 flex gap-2">
                          <Button
                            type="button"
                            size="sm"
                            onClick={() =>
                              setDecision({ app, status: "approved" })
                            }
                            className="h-8 flex-1 rounded-lg bg-emerald-600 text-[11px] font-extrabold text-white hover:bg-emerald-700"
                          >
                            Approve
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() =>
                              setDecision({ app, status: "rejected" })
                            }
                            className="h-8 flex-1 rounded-lg border-red-200 text-[11px] font-extrabold text-red-600 hover:bg-red-50"
                          >
                            Reject
                          </Button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </>
            )}
          </div>
        </section>

        <div className="grid min-w-0 gap-5">
          {/* Listing status mix */}
          <section className={`${adminPanelClass} min-w-0 p-5`}>
            <AdminPanelHeader
              icon={CheckCircle2}
              title="Listing Status Mix"
              subtitle="Distribution across every marketplace listing."
            />
            {overview.totalListings === 0 ? (
              <p className="mt-4 rounded-xl border border-dashed border-brand-border bg-[#fffaf4] px-4 py-5 text-center text-xs text-muted-foreground">
                No listings have been created yet.
              </p>
            ) : (
              <div className="mt-4 space-y-3">
                {statusMix.map((item) => {
                  const percent =
                    overview.totalListings > 0
                      ? Math.round((item.value / overview.totalListings) * 100)
                      : 0;
                  return (
                    <div key={item.label}>
                      <div className="flex items-center justify-between gap-3 text-xs">
                        <span className="font-bold text-foreground">
                          {item.label}
                        </span>
                        <span className="text-muted-foreground">
                          <span className="font-extrabold text-brand-brown-dark">
                            {item.value}
                          </span>{" "}
                          ({percent}%)
                        </span>
                      </div>
                      <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-secondary">
                        <div
                          className={`h-full rounded-full transition-all ${item.barClass}`}
                          style={{
                            width: `${Math.max(percent, item.value > 0 ? 4 : 0)}%`,
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Popular categories */}
          <section className={`${adminPanelClass} min-w-0 p-5`}>
            <AdminPanelHeader
              icon={FolderKanban}
              title="Popular Categories"
              subtitle="Categories ranked by number of listings."
            />
            {popularCategories.length === 0 ? (
              <p className="mt-4 rounded-xl border border-dashed border-brand-border bg-[#fffaf4] px-4 py-5 text-center text-xs text-muted-foreground">
                No category activity yet.
              </p>
            ) : (
              <div className="mt-4 space-y-2.5">
                {popularCategories.slice(0, 5).map((cat, index) => {
                  const maxCount = Math.max(
                    ...popularCategories.map((item) => item.listingCount),
                    1
                  );
                  const width = Math.round(
                    (cat.listingCount / maxCount) * 100
                  );
                  return (
                    <div key={cat.categoryId ?? cat.name}>
                      <div className="flex items-center justify-between gap-3 text-xs">
                        <span className="min-w-0 truncate font-bold text-foreground">
                          <span className="mr-1.5 text-[10px] font-extrabold text-muted-foreground">
                            {index + 1}.
                          </span>
                          {cat.name}
                        </span>
                        <span className="shrink-0 text-[11px] font-bold text-brand-brown-dark">
                          {cat.listingCount}{" "}
                          {cat.listingCount === 1 ? "listing" : "listings"}
                        </span>
                      </div>
                      <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-secondary">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[#f6ae4b] to-[#f28c18]"
                          style={{ width: `${Math.max(width, 6)}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </div>

      {/* Recent orders + top sellers */}
      <div className="grid min-w-0 gap-5 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <section className={`${adminPanelClass} min-w-0`}>
          <div className="min-w-0 p-5 sm:p-6">
            <AdminPanelHeader
              icon={ShoppingBag}
              title="Recent Orders"
              subtitle="The latest orders placed across the marketplace."
              action={
                <Link
                  href="/dashboard/admin/orders"
                  className={adminViewAllLinkClass}
                >
                  Manage Orders
                  <ArrowRight aria-hidden="true" className="size-3.5" />
                </Link>
              }
            />

            {recentOrders.length === 0 ? (
              <div className="mt-4 flex flex-col items-center justify-center rounded-xl border border-dashed border-brand-border bg-[#fffaf4] px-5 py-9 text-center">
                <span className="grid size-11 place-items-center rounded-full bg-secondary text-brand-brown-dark">
                  <ShoppingBag aria-hidden="true" className="size-5" />
                </span>
                <p className="mt-3 text-sm font-extrabold text-foreground">
                  No orders yet
                </p>
                <p className="mt-1 max-w-xs text-xs leading-relaxed text-muted-foreground">
                  Recent orders will appear here as buyers purchase listings.
                </p>
              </div>
            ) : (
              <div className="mt-4 -mx-2 overflow-x-auto pb-1 sm:-mx-3">
                <Table className="min-w-[560px]">
                  <TableHeader>
                    <TableRow className="border-brand-border/60 hover:bg-transparent">
                      <TableHead className="pl-3 text-[10px] font-extrabold uppercase tracking-[0.08em] text-muted-foreground">
                        Order
                      </TableHead>
                      <TableHead className="text-[10px] font-extrabold uppercase tracking-[0.08em] text-muted-foreground">
                        Listing
                      </TableHead>
                      <TableHead className="text-[10px] font-extrabold uppercase tracking-[0.08em] text-muted-foreground">
                        Buyer
                      </TableHead>
                      <TableHead className="text-[10px] font-extrabold uppercase tracking-[0.08em] text-muted-foreground">
                        Amount
                      </TableHead>
                      <TableHead className="pr-3 text-[10px] font-extrabold uppercase tracking-[0.08em] text-muted-foreground">
                        Status
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {recentOrders.slice(0, 6).map((order) => {
                      const orderId = getId(order);
                      const title = getOrderListingTitle(order);
                      const buyer = getBuyerInfo(order);
                      return (
                        <TableRow
                          key={orderId}
                          className="border-brand-border/50 hover:bg-[#fffaf4]"
                        >
                          <TableCell className="py-2.5 pl-3">
                            <p className="font-mono text-[11px] font-bold text-brand-brown-dark">
                              #{orderId.slice(-8).toUpperCase()}
                            </p>
                            <p className="mt-0.5 whitespace-nowrap text-[10px] text-muted-foreground">
                              {formatDate(order.createdAt)}
                            </p>
                          </TableCell>
                          <TableCell>
                            <div className="flex max-w-[200px] items-center gap-2.5">
                              <AdminThumb
                                src={getOrderListingImage(order)}
                                alt={title}
                                className="size-9 rounded-lg"
                                icon={Package}
                              />
                              <span className="truncate text-[12px] font-bold text-foreground">
                                {title}
                              </span>
                            </div>
                          </TableCell>
                          <TableCell>
                            <p className="max-w-[120px] truncate text-[12px] font-bold text-foreground">
                              {buyer.name}
                            </p>
                            <p className="max-w-[120px] truncate text-[10px] text-muted-foreground">
                              {buyer.email ?? "—"}
                            </p>
                          </TableCell>
                          <TableCell className="whitespace-nowrap text-[12px] font-extrabold text-foreground">
                            {formatPrice(order.amount)}
                          </TableCell>
                          <TableCell className="pr-3">
                            <div className="flex flex-wrap gap-1.5">
                              <AdminStatusBadge status={order.paymentStatus} />
                              <AdminStatusBadge status={order.status} />
                            </div>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            )}
          </div>
        </section>

        <section className={`${adminPanelClass} min-w-0 p-5 sm:p-6`}>
          <AdminPanelHeader
            icon={Wallet}
            title="Top Sellers"
            subtitle="Sellers ranked by verified revenue."
          />
          {topSellers.length === 0 ? (
            <p className="mt-4 rounded-xl border border-dashed border-brand-border bg-[#fffaf4] px-4 py-7 text-center text-xs text-muted-foreground">
              No seller sales recorded yet.
            </p>
          ) : (
            <div className="mt-4 space-y-2.5">
              {topSellers.slice(0, 5).map((seller, index) => {
                const name = seller.name || "Seller";
                return (
                  <div
                    key={seller.sellerId ?? `${name}-${index}`}
                    className="flex items-center gap-3 rounded-xl border border-brand-border/70 bg-[#fffdfa] p-2.5"
                  >
                    <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-[#fdf0df] text-[11px] font-extrabold text-brand-brown-dark">
                      {index + 1}
                    </span>
                    <AdminAvatar
                      name={name}
                      className="size-8 text-[10px]"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[12px] font-bold text-foreground">
                        {name}
                      </p>
                      <p className="truncate text-[10px] text-muted-foreground">
                        {seller.totalOrders}{" "}
                        {seller.totalOrders === 1 ? "order" : "orders"}
                      </p>
                    </div>
                    <span className="shrink-0 text-[12px] font-extrabold text-brand-brown-dark">
                      {formatPrice(seller.totalRevenue)}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      <ConfirmDialog
        open={Boolean(decision)}
        onOpenChange={(open) => {
          if (!open && !busyDecision) setDecision(null);
        }}
        title={
          decision?.status === "approved"
            ? "Approve this seller?"
            : "Reject this seller application?"
        }
        description={
          decision
            ? `${decision.app.user?.name ?? "This applicant"} will ${
                decision.status === "approved"
                  ? `be approved as a verified seller for ${decision.app.businessName}.`
                  : `not be approved as a seller. They will stay a buyer account.`
              }`
            : ""
        }
        confirmLabel={
          decision?.status === "approved" ? "Approve Seller" : "Reject Seller"
        }
        destructive={decision?.status === "rejected"}
        onConfirm={() => void confirmDecision()}
      />
    </div>
  );
}
