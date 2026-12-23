"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Ban,
  CalendarDays,
  CheckCircle2,
  Clock,
  Eye,
  FileText,
  Mail,
  MapPin,
  Package,
  Phone,
  RefreshCw,
  RotateCcw,
  Search,
  ShieldCheck,
  ShoppingBag,
  Store,
  UserCheck,
  UserX,
  X,
} from "lucide-react";
import { toast } from "sonner";
import ConfirmDialog from "@/components/dashboard/ConfirmDialog";
import AdminReasonDialog from "@/components/dashboard/admin/AdminReasonDialog";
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
import { getBuyerInfo, isOrderPaid } from "@/lib/seller";
import { cn } from "@/lib/utils";
import {
  dashboardApi,
  getId,
  getOrderListingTitle,
  type ApiListing,
  type ApiOrder,
  type ApiSellerApplication,
  type ApiUser,
} from "@/services/dashboardApi";

type MainTab = "accounts" | "applications";
type SellerStatusFilter = "all" | "approved" | "pending" | "rejected";
type AccountStateFilter = "all" | "active" | "suspended";
type AppStatusFilter = "all" | "pending" | "approved" | "rejected";

type DecisionTarget = {
  userId: string;
  name: string;
  businessName?: string;
  app?: ApiSellerApplication;
};

const SELLER_STATUSES: { value: SellerStatusFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "approved", label: "Approved" },
  { value: "pending", label: "Pending" },
  { value: "rejected", label: "Rejected" },
];

const APP_STATUSES: { value: AppStatusFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
];

function getAppUserId(app: ApiSellerApplication): string {
  return getId(app.user) || String(app.userId ?? "");
}

export function resolveSellerStatus(
  user: ApiUser | undefined,
  app?: ApiSellerApplication
): SellerStatusFilter {
  const raw =
    user?.sellerStatus ||
    user?.sellerApplicationStatus ||
    app?.status ||
    (user?.isSellerApproved ? "approved" : "pending");
  if (raw === "approved" || raw === "rejected") return raw;
  return "pending";
}

function SellersLoading() {
  return (
    <div className="space-y-5" aria-label="Loading sellers">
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
              className="h-8 w-24 animate-pulse rounded-full bg-secondary"
            />
          ))}
        </div>
        <div className="mt-5 space-y-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <div key={index} className="flex items-center gap-3">
              <div className="size-10 animate-pulse rounded-full bg-secondary" />
              <div className="flex-1 space-y-2">
                <div className="h-3 w-2/5 animate-pulse rounded bg-secondary" />
                <div className="h-2.5 w-1/4 animate-pulse rounded bg-secondary" />
              </div>
              <div className="h-6 w-20 animate-pulse rounded-full bg-secondary" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function AdminSellersPage() {
  const [sellers, setSellers] = useState<ApiUser[]>([]);
  const [apps, setApps] = useState<ApiSellerApplication[]>([]);
  const [listings, setListings] = useState<ApiListing[]>([]);
  const [orders, setOrders] = useState<ApiOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const [tab, setTab] = useState<MainTab>("accounts");
  const [search, setSearch] = useState("");
  const [sellerFilter, setSellerFilter] =
    useState<SellerStatusFilter>("all");
  const [accountFilter, setAccountFilter] =
    useState<AccountStateFilter>("all");
  const [appFilter, setAppFilter] = useState<AppStatusFilter>("all");

  const [selectedAccountId, setSelectedAccountId] = useState<string | null>(
    null
  );
  const [selectedAppId, setSelectedAppId] = useState<string | null>(null);
  const [approveTarget, setApproveTarget] = useState<DecisionTarget | null>(
    null
  );
  const [rejectTarget, setRejectTarget] = useState<DecisionTarget | null>(
    null
  );
  const [banTarget, setBanTarget] = useState<ApiUser | null>(null);
  const [banBusy, setBanBusy] = useState(false);
  const [decisionBusy, setDecisionBusy] = useState(false);

  useEffect(() => {
    let active = true;

    Promise.all([
      dashboardApi.getSellerAccounts(),
      dashboardApi.getSellerApplications(),
      dashboardApi.getAdminListings(),
      dashboardApi.getOrders("type=all&limit=100"),
    ])
      .then(([accountItems, appItems, listingItems, orderItems]) => {
        if (!active) return;
        setSellers(accountItems);
        setApps(appItems);
        setListings(listingItems);
        setOrders(orderItems);
        setError(null);
      })
      .catch((err) => {
        if (!active) return;
        const message =
          err instanceof Error
            ? err.message
            : "Could not load sellers and applications.";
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

  const latestAppByUser = useMemo(() => {
    const map = new Map<string, ApiSellerApplication>();
    const sorted = [...apps].sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
    for (const app of sorted) {
      const userId = getAppUserId(app);
      if (userId && !map.has(userId)) map.set(userId, app);
    }
    return map;
  }, [apps]);

  const stats = useMemo(() => {
    let approved = 0;
    let pending = 0;
    let rejected = 0;
    let suspended = 0;
    for (const seller of sellers) {
      const status = resolveSellerStatus(
        seller,
        latestAppByUser.get(getId(seller))
      );
      if (status === "approved") approved += 1;
      else if (status === "rejected") rejected += 1;
      else pending += 1;
      if (seller.isBanned) suspended += 1;
    }
    return {
      total: sellers.length,
      approved,
      pending,
      rejected,
      suspended,
      pendingApps: apps.filter((app) => app.status === "pending").length,
    };
  }, [sellers, apps, latestAppByUser]);

  const listingStats = useMemo(() => {
    const map = new Map<string, { total: number; active: number; sold: number }>();
    for (const listing of listings) {
      const sellerId = getId(listing.sellerId);
      if (!sellerId) continue;
      const entry = map.get(sellerId) ?? { total: 0, active: 0, sold: 0 };
      entry.total += 1;
      if (listing.status === "approved" || listing.status === "active") {
        entry.active += 1;
      }
      if (listing.status === "sold") entry.sold += 1;
      map.set(sellerId, entry);
    }
    return map;
  }, [listings]);

  const salesStats = useMemo(() => {
    const map = new Map<string, { orders: number; revenue: number }>();
    for (const order of orders) {
      const sellerId = getId(order.sellerId);
      if (!sellerId) continue;
      const entry = map.get(sellerId) ?? { orders: 0, revenue: 0 };
      entry.orders += 1;
      if (isOrderPaid(order)) entry.revenue += order.amount;
      map.set(sellerId, entry);
    }
    return map;
  }, [orders]);

  const filteredSellers = useMemo(() => {
    const query = search.trim().toLowerCase();
    return sellers
      .filter((seller) => {
        if (
          accountFilter === "suspended" &&
          !seller.isBanned
        ) {
          return false;
        }
        if (accountFilter === "active" && seller.isBanned) return false;
        if (sellerFilter !== "all") {
          const status = resolveSellerStatus(
            seller,
            latestAppByUser.get(getId(seller))
          );
          if (status !== sellerFilter) return false;
        }
        if (!query) return true;
        return [
          seller.name,
          seller.email,
          seller.businessName ?? "",
          seller.phone ?? "",
        ].some((value) => value.toLowerCase().includes(query));
      })
      .sort((a, b) => {
        const aPending = resolveSellerStatus(a) === "pending" ? 0 : 1;
        const bPending = resolveSellerStatus(b) === "pending" ? 0 : 1;
        if (aPending !== bPending) return aPending - bPending;
        return (
          new Date(b.createdAt ?? 0).getTime() -
          new Date(a.createdAt ?? 0).getTime()
        );
      });
  }, [
    sellers,
    search,
    accountFilter,
    sellerFilter,
    latestAppByUser,
  ]);

  const filteredApps = useMemo(() => {
    const query = search.trim().toLowerCase();
    return apps.filter((app) => {
      if (appFilter !== "all" && app.status !== appFilter) return false;
      if (!query) return true;
      return [
        app.user?.name ?? "",
        app.user?.email ?? "",
        app.businessName ?? "",
        app.nidOrDocument ?? "",
      ].some((value) => value.toLowerCase().includes(query));
    });
  }, [apps, appFilter, search]);

  const selectedAccount = selectedAccountId
    ? sellers.find((seller) => getId(seller) === selectedAccountId) ?? null
    : null;
  const selectedApp = selectedAppId
    ? apps.find((app) => getId(app) === selectedAppId) ?? null
    : null;

  const selectedAccountApp = selectedAccount
    ? latestAppByUser.get(getId(selectedAccount))
    : undefined;

  function listingsFor(sellerId: string) {
    return listings.filter((listing) => getId(listing.sellerId) === sellerId);
  }

  function ordersFor(sellerId: string) {
    return orders.filter((order) => getId(order.sellerId) === sellerId);
  }

  async function confirmApprove() {
    if (!approveTarget) return;
    const { userId, name, app } = approveTarget;
    setDecisionBusy(true);
    try {
      await dashboardApi.approveSeller(userId);
      setApps((prev) =>
        prev.map((item) =>
          getAppUserId(item) === userId && item.status === "pending"
            ? { ...item, status: "approved" as const }
            : item
        )
      );
      setSellers((prev) => {
        const exists = prev.some((seller) => getId(seller) === userId);
        if (exists) {
          return prev.map((seller) =>
            getId(seller) === userId
              ? {
                  ...seller,
                  role: "seller" as const,
                  isSellerApproved: true,
                  sellerStatus: "approved",
                  sellerApplicationStatus: "approved",
                }
              : seller
          );
        }
        if (!app) return prev;
        return [
          ...prev,
          {
            _id: userId,
            name: app.user?.name ?? "Seller",
            email: app.user?.email ?? "",
            role: "seller" as const,
            sellerStatus: "approved",
            sellerApplicationStatus: "approved",
            isSellerApproved: true,
            phone: app.user?.phone,
            avatar: app.user?.avatar,
            profileImage: app.user?.profileImage,
            businessName: app.businessName,
            businessDescription: app.businessDescription,
          },
        ];
      });
      toast.success(`${name} is now an approved seller.`);
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : "Could not approve seller application."
      );
    } finally {
      setDecisionBusy(false);
      setApproveTarget(null);
    }
  }

  async function confirmReject(reason: string) {
    if (!rejectTarget) return;
    const { userId, name } = rejectTarget;
    setDecisionBusy(true);
    try {
      await dashboardApi.rejectSeller(userId, reason || undefined);
      setApps((prev) =>
        prev.map((item) =>
          getAppUserId(item) === userId && item.status === "pending"
            ? {
                ...item,
                status: "rejected" as const,
                rejectionReason: reason || item.rejectionReason,
              }
            : item
        )
      );
      setSellers((prev) =>
        prev.map((seller) =>
          getId(seller) === userId
            ? {
                ...seller,
                sellerStatus: "rejected",
                sellerApplicationStatus: "rejected",
                isSellerApproved: false,
              }
            : seller
        )
      );
      toast.success(`${name}'s seller application was rejected.`);
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : "Could not reject seller application."
      );
    } finally {
      setDecisionBusy(false);
      setRejectTarget(null);
    }
  }

  async function confirmBan() {
    if (!banTarget) return;
    const id = getId(banTarget);
    const nextBanned = !banTarget.isBanned;
    setBanBusy(true);
    try {
      await dashboardApi.banUser(id, nextBanned);
      setSellers((prev) =>
        prev.map((seller) =>
          getId(seller) === id
            ? { ...seller, isBanned: nextBanned }
            : seller
        )
      );
      toast.success(
        nextBanned
          ? `${banTarget.name} has been suspended.`
          : `${banTarget.name}'s seller account has been restored.`
      );
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : "Could not update seller account status."
      );
    } finally {
      setBanBusy(false);
      setBanTarget(null);
    }
  }

  if (loading) return <SellersLoading />;

  if (error) {
    return (
      <AdminErrorState
        title="Could not load sellers"
        message={error}
        onRetry={retryLoad}
      />
    );
  }

  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <AdminStatCard
          label="Total Sellers"
          value={stats.total}
          icon={Store}
          tone="amber"
          hint={`${stats.approved} approved • ${stats.rejected} rejected`}
        />
        <AdminStatCard
          label="Approved Sellers"
          value={stats.approved}
          icon={ShieldCheck}
          tone="green"
          hint="Verified and able to sell"
        />
        <AdminStatCard
          label="Pending Applications"
          value={stats.pendingApps}
          icon={Clock}
          tone="blue"
          hint="Awaiting admin review"
        />
        <AdminStatCard
          label="Suspended Sellers"
          value={stats.suspended}
          icon={Ban}
          tone="red"
          hint="Blocked from marketplace access"
        />
      </div>

      <section className={`${adminPanelClass} overflow-hidden`}>
        <div className="flex flex-col gap-4 border-b border-brand-border/70 p-4 sm:p-5 xl:flex-row xl:items-center xl:justify-between">
          <div
            role="tablist"
            aria-label="Seller management sections"
            className="flex flex-wrap items-center gap-1.5 rounded-xl bg-[#fdf4e9] p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={tab === "accounts"}
              onClick={() => setTab("accounts")}
              className={cn(
                "cursor-pointer rounded-lg px-3.5 py-2 text-xs font-extrabold transition-colors",
                tab === "accounts"
                  ? "bg-brand-brown-dark text-white shadow-sm"
                  : "text-brand-brown-dark hover:bg-white/70"
              )}
            >
              Seller Accounts{" "}
              <span
                className={cn(
                  "ml-1 text-[10px]",
                  tab === "accounts" ? "text-white/70" : "text-muted-foreground"
                )}
              >
                {sellers.length}
              </span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === "applications"}
              onClick={() => setTab("applications")}
              className={cn(
                "relative cursor-pointer rounded-lg px-3.5 py-2 text-xs font-extrabold transition-colors",
                tab === "applications"
                  ? "bg-brand-brown-dark text-white shadow-sm"
                  : "text-brand-brown-dark hover:bg-white/70"
              )}
            >
              Applications{" "}
              <span
                className={cn(
                  "ml-1 text-[10px]",
                  tab === "applications"
                    ? "text-white/70"
                    : "text-muted-foreground"
                )}
              >
                {apps.length}
              </span>
              {stats.pendingApps > 0 ? (
                <span
                  aria-label={`${stats.pendingApps} pending applications`}
                  className="absolute -right-1.5 -top-1.5 grid min-w-4 place-items-center rounded-full bg-brand-orange px-1 text-[9px] font-extrabold leading-4 text-white"
                >
                  {stats.pendingApps}
                </span>
              ) : null}
            </button>
          </div>

          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
            {tab === "accounts" ? (
              <select
                aria-label="Filter seller accounts by account state"
                value={accountFilter}
                onChange={(event) =>
                  setAccountFilter(event.target.value as AccountStateFilter)
                }
                className="h-10 cursor-pointer rounded-xl border border-brand-border bg-white px-3 text-xs font-bold text-foreground outline-none transition-colors focus:border-brand-brown focus:ring-2 focus:ring-brand-orange/20"
              >
                <option value="all">All Account States</option>
                <option value="active">Active Accounts</option>
                <option value="suspended">
                  Suspended ({stats.suspended})
                </option>
              </select>
            ) : (
              <select
                aria-label="Filter applications by status"
                value={appFilter}
                onChange={(event) =>
                  setAppFilter(event.target.value as AppStatusFilter)
                }
                className="h-10 cursor-pointer rounded-xl border border-brand-border bg-white px-3 text-xs font-bold text-foreground outline-none transition-colors focus:border-brand-brown focus:ring-2 focus:ring-brand-orange/20"
              >
                <option value="all">All Applications</option>
                <option value="pending">
                  Pending ({stats.pendingApps})
                </option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
              </select>
            )}

            <div className="relative">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground/80"
              />
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder={
                  tab === "accounts"
                    ? "Search sellers, business, phone..."
                    : "Search applicants, business, NID..."
                }
                aria-label="Search sellers"
                className={cn(adminInputClass, "h-10 w-full pl-9 pr-9 sm:w-72")}
              />
              {search ? (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 grid size-5 -translate-y-1/2 cursor-pointer place-items-center rounded-full text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                >
                  <X aria-hidden="true" className="size-3.5" />
                </button>
              ) : null}
            </div>

            <Button
              type="button"
              variant="outline"
              onClick={retryLoad}
              aria-label="Refresh sellers"
              className="h-10 w-10 shrink-0 rounded-xl border-brand-border bg-white p-0"
            >
              <RefreshCw aria-hidden="true" className="size-4" />
            </Button>
          </div>
        </div>

        {tab === "accounts" ? (
          <>
            <div className="flex flex-wrap items-center gap-1.5 border-b border-brand-border/70 px-4 py-3 sm:px-5">
              <span className="mr-1 text-[10px] font-extrabold uppercase tracking-[0.08em] text-muted-foreground">
                Seller status
              </span>
              {SELLER_STATUSES.map((option) => {
                const active = sellerFilter === option.value;
                const count =
                  option.value === "all"
                    ? sellers.length
                    : sellers.filter(
                        (seller) =>
                          resolveSellerStatus(
                            seller,
                            latestAppByUser.get(getId(seller))
                          ) === option.value
                      ).length;
                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setSellerFilter(option.value)}
                    aria-pressed={active}
                    className={cn(
                      "cursor-pointer rounded-full border px-3 py-1.5 text-[11px] font-extrabold transition-colors",
                      active
                        ? "border-brand-brown-dark bg-brand-brown-dark text-white"
                        : "border-brand-border bg-white text-brand-brown-dark hover:border-brand-orange/50 hover:bg-[#fff5e8]"
                    )}
                  >
                    {option.label}{" "}
                    <span
                      className={cn(
                        "text-[10px]",
                        active ? "text-white/70" : "text-muted-foreground"
                      )}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>

            {filteredSellers.length === 0 ? (
              <div className="flex flex-col items-center justify-center px-5 py-14 text-center">
                <span className="grid size-12 place-items-center rounded-2xl bg-secondary text-brand-brown-dark">
                  <Store aria-hidden="true" className="size-5" />
                </span>
                <p className="mt-3 text-sm font-extrabold text-foreground">
                  No seller accounts found
                </p>
                <p className="mt-1 max-w-xs text-xs leading-relaxed text-muted-foreground">
                  Approve a seller application or promote a buyer to see seller
                  accounts here.
                </p>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setTab("applications")}
                  className="mt-4 h-9 rounded-xl border-brand-border bg-white px-4 text-xs font-bold"
                >
                  View Applications
                </Button>
              </div>
            ) : (
              <>
                <div className="hidden overflow-x-auto lg:block">
                  <Table>
                    <TableHeader>
                      <TableRow className="border-brand-border/60 hover:bg-transparent">
                        <TableHead className="pl-5 text-[10px] font-extrabold uppercase tracking-[0.08em] text-muted-foreground">
                          Seller
                        </TableHead>
                        <TableHead className="text-[10px] font-extrabold uppercase tracking-[0.08em] text-muted-foreground">
                          Business
                        </TableHead>
                        <TableHead className="text-[10px] font-extrabold uppercase tracking-[0.08em] text-muted-foreground">
                          Seller Status
                        </TableHead>
                        <TableHead className="text-[10px] font-extrabold uppercase tracking-[0.08em] text-muted-foreground">
                          Account
                        </TableHead>
                        <TableHead className="text-[10px] font-extrabold uppercase tracking-[0.08em] text-muted-foreground">
                          Listings / Sales
                        </TableHead>
                        <TableHead className="text-[10px] font-extrabold uppercase tracking-[0.08em] text-muted-foreground">
                          Joined
                        </TableHead>
                        <TableHead className="pr-5 text-right text-[10px] font-extrabold uppercase tracking-[0.08em] text-muted-foreground">
                          Actions
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredSellers.map((seller) => {
                        const id = getId(seller);
                        const app = latestAppByUser.get(id);
                        const status = resolveSellerStatus(seller, app);
                        const lStats = listingStats.get(id) ?? {
                          total: 0,
                          active: 0,
                          sold: 0,
                        };
                        const sStats = salesStats.get(id) ?? {
                          orders: 0,
                          revenue: 0,
                        };
                        return (
                          <TableRow
                            key={id}
                            className="border-brand-border/50 hover:bg-[#fffaf4]"
                          >
                            <TableCell className="py-3 pl-5">
                              <div className="flex min-w-[190px] items-center gap-3">
                                <AdminAvatar
                                  src={seller.profileImage || seller.avatar}
                                  name={seller.name}
                                  className="size-10 text-xs"
                                />
                                <div className="min-w-0">
                                  <p className="max-w-[180px] truncate text-[13px] font-bold text-foreground">
                                    {seller.name}
                                  </p>
                                  <p className="max-w-[180px] truncate text-[11px] text-muted-foreground">
                                    {seller.email}
                                  </p>
                                </div>
                              </div>
                            </TableCell>
                            <TableCell>
                              <p className="max-w-[150px] truncate text-[12px] font-bold text-foreground">
                                {seller.businessName || "—"}
                              </p>
                              <p className="text-[11px] text-muted-foreground">
                                {seller.phone || "No phone"}
                              </p>
                            </TableCell>
                            <TableCell>
                              <AdminStatusBadge status={status} />
                            </TableCell>
                            <TableCell>
                              <AdminStatusBadge
                                status={seller.isBanned ? "banned" : "active"}
                                label={seller.isBanned ? "Suspended" : "Active"}
                              />
                            </TableCell>
                            <TableCell>
                              <p className="text-[11px] font-bold text-foreground">
                                {lStats.total}{" "}
                                {lStats.total === 1 ? "listing" : "listings"}
                              </p>
                              <p className="text-[10px] text-muted-foreground">
                                {sStats.orders}{" "}
                                {sStats.orders === 1 ? "sale" : "sales"} •{" "}
                                {formatPrice(sStats.revenue)}
                              </p>
                            </TableCell>
                            <TableCell className="whitespace-nowrap text-[11px] text-muted-foreground">
                              {seller.createdAt
                                ? formatDate(seller.createdAt)
                                : "—"}
                            </TableCell>
                            <TableCell className="pr-5 text-right">
                              <div className="inline-flex flex-wrap justify-end gap-1.5">
                                {status === "pending" && !seller.isBanned ? (
                                  <>
                                    <Button
                                      type="button"
                                      size="sm"
                                      onClick={() =>
                                        setApproveTarget({
                                          userId: id,
                                          name: seller.name,
                                          businessName: seller.businessName,
                                          app: app,
                                        })
                                      }
                                      className="h-8 gap-1 rounded-lg bg-emerald-600 px-2.5 text-[11px] font-extrabold text-white hover:bg-emerald-700"
                                    >
                                      <UserCheck
                                        aria-hidden="true"
                                        className="size-3.5"
                                      />
                                      Approve
                                    </Button>
                                    <Button
                                      type="button"
                                      size="sm"
                                      variant="outline"
                                      onClick={() =>
                                        setRejectTarget({
                                          userId: id,
                                          name: seller.name,
                                          businessName: seller.businessName,
                                          app: app,
                                        })
                                      }
                                      className="h-8 rounded-lg border-red-200 px-2.5 text-[11px] font-extrabold text-red-600 hover:bg-red-50"
                                    >
                                      Reject
                                    </Button>
                                  </>
                                ) : null}
                                <Button
                                  type="button"
                                  size="sm"
                                  variant="outline"
                                  onClick={() => setSelectedAccountId(id)}
                                  className="h-8 gap-1 rounded-lg border-brand-border px-2.5 text-[11px] font-bold"
                                >
                                  <Eye
                                    aria-hidden="true"
                                    className="size-3.5"
                                  />
                                  View
                                </Button>
                                {status === "approved" ? (
                                  <Button
                                    type="button"
                                    size="sm"
                                    variant="outline"
                                    onClick={() => setBanTarget(seller)}
                                    className={cn(
                                      "h-8 gap-1 rounded-lg px-2.5 text-[11px] font-bold",
                                      seller.isBanned
                                        ? "border-emerald-200 text-emerald-700 hover:bg-emerald-50"
                                        : "border-red-200 text-red-600 hover:bg-red-50"
                                    )}
                                  >
                                    {seller.isBanned ? (
                                      <RotateCcw
                                        aria-hidden="true"
                                        className="size-3.5"
                                      />
                                    ) : (
                                      <Ban
                                        aria-hidden="true"
                                        className="size-3.5"
                                      />
                                    )}
                                    {seller.isBanned ? "Restore" : "Suspend"}
                                  </Button>
                                ) : null}
                              </div>
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </div>

                <div className="grid gap-3 p-4 sm:grid-cols-2 lg:hidden">
                  {filteredSellers.map((seller) => {
                    const id = getId(seller);
                    const app = latestAppByUser.get(id);
                    const status = resolveSellerStatus(seller, app);
                    const name = seller.businessName || seller.name;
                    const lStats = listingStats.get(id) ?? {
                      total: 0,
                      active: 0,
                      sold: 0,
                    };
                    const sStats = salesStats.get(id) ?? {
                      orders: 0,
                      revenue: 0,
                    };
                    return (
                      <article
                        key={id}
                        className="rounded-2xl border border-brand-border/75 bg-[#fffdfa] p-3.5"
                      >
                        <div className="flex items-start gap-3">
                          <AdminAvatar
                            src={seller.profileImage || seller.avatar}
                            name={seller.name}
                            className="size-11 text-xs"
                          />
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-[13px] font-extrabold text-foreground">
                              {name}
                            </p>
                            <p className="truncate text-[11px] text-muted-foreground">
                              {seller.name} • {seller.email}
                            </p>
                            <div className="mt-2 flex flex-wrap gap-1.5">
                              <AdminStatusBadge status={status} />
                              <AdminStatusBadge
                                status={seller.isBanned ? "banned" : "active"}
                                label={
                                  seller.isBanned ? "Suspended" : "Active"
                                }
                              />
                            </div>
                          </div>
                        </div>

                        <div className="mt-3 grid grid-cols-2 gap-2 rounded-xl bg-secondary/60 p-2.5 text-[11px]">
                          <div>
                            <p className="text-muted-foreground">Listings</p>
                            <p className="font-extrabold text-foreground">
                              {lStats.total} total • {lStats.active} active
                            </p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Sales</p>
                            <p className="font-extrabold text-foreground">
                              {sStats.orders} orders •{" "}
                              {formatPrice(sStats.revenue)}
                            </p>
                          </div>
                        </div>

                        <div className="mt-3 grid grid-cols-2 gap-2">
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => setSelectedAccountId(id)}
                            className="h-8 gap-1.5 rounded-lg border-brand-border text-[11px] font-bold"
                          >
                            <Eye aria-hidden="true" className="size-3.5" />
                            View Details
                          </Button>
                          {status === "pending" && !seller.isBanned ? (
                            <Button
                              type="button"
                              size="sm"
                              onClick={() =>
                                setApproveTarget({
                                  userId: id,
                                  name: seller.name,
                                  businessName: seller.businessName,
                                  app,
                                })
                              }
                              className="h-8 gap-1.5 rounded-lg bg-emerald-600 text-[11px] font-extrabold text-white hover:bg-emerald-700"
                            >
                              <UserCheck
                                aria-hidden="true"
                                className="size-3.5"
                              />
                              Approve
                            </Button>
                          ) : status === "approved" ? (
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              onClick={() => setBanTarget(seller)}
                              className={cn(
                                "h-8 gap-1.5 rounded-lg text-[11px] font-bold",
                                seller.isBanned
                                  ? "border-emerald-200 text-emerald-700 hover:bg-emerald-50"
                                  : "border-red-200 text-red-600 hover:bg-red-50"
                              )}
                            >
                              {seller.isBanned ? (
                                <RotateCcw
                                  aria-hidden="true"
                                  className="size-3.5"
                                />
                              ) : (
                                <Ban
                                  aria-hidden="true"
                                  className="size-3.5"
                                />
                              )}
                              {seller.isBanned ? "Restore" : "Suspend"}
                            </Button>
                          ) : null}
                          {status === "pending" && !seller.isBanned ? (
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              onClick={() =>
                                setRejectTarget({
                                  userId: id,
                                  name: seller.name,
                                  businessName: seller.businessName,
                                  app,
                                })
                              }
                              className="col-span-2 h-8 rounded-lg border-red-200 text-[11px] font-extrabold text-red-600 hover:bg-red-50"
                            >
                              Reject Application
                            </Button>
                          ) : null}
                        </div>
                      </article>
                    );
                  })}
                </div>
              </>
            )}
          </>
        ) : (
          <>
            <div className="flex flex-wrap items-center gap-1.5 border-b border-brand-border/70 px-4 py-3 sm:px-5">
              <span className="mr-1 text-[10px] font-extrabold uppercase tracking-[0.08em] text-muted-foreground">
                Application status
              </span>
              {APP_STATUSES.map((option) => {
                const active = appFilter === option.value;
                const count =
                  option.value === "all"
                    ? apps.length
                    : apps.filter((app) => app.status === option.value).length;
                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setAppFilter(option.value)}
                    aria-pressed={active}
                    className={cn(
                      "cursor-pointer rounded-full border px-3 py-1.5 text-[11px] font-extrabold transition-colors",
                      active
                        ? "border-brand-brown-dark bg-brand-brown-dark text-white"
                        : "border-brand-border bg-white text-brand-brown-dark hover:border-brand-orange/50 hover:bg-[#fff5e8]"
                    )}
                  >
                    {option.label}{" "}
                    <span
                      className={cn(
                        "text-[10px]",
                        active ? "text-white/70" : "text-muted-foreground"
                      )}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>

            {filteredApps.length === 0 ? (
              <div className="flex flex-col items-center justify-center px-5 py-14 text-center">
                <span className="grid size-12 place-items-center rounded-2xl bg-secondary text-brand-brown-dark">
                  <FileText aria-hidden="true" className="size-5" />
                </span>
                <p className="mt-3 text-sm font-extrabold text-foreground">
                  No applications match your filters
                </p>
                <p className="mt-1 max-w-xs text-xs leading-relaxed text-muted-foreground">
                  Buyer seller applications will appear here for verification.
                </p>
              </div>
            ) : (
              <>
                <div className="hidden overflow-x-auto lg:block">
                  <Table>
                    <TableHeader>
                      <TableRow className="border-brand-border/60 hover:bg-transparent">
                        <TableHead className="pl-5 text-[10px] font-extrabold uppercase tracking-[0.08em] text-muted-foreground">
                          Applicant
                        </TableHead>
                        <TableHead className="text-[10px] font-extrabold uppercase tracking-[0.08em] text-muted-foreground">
                          Business
                        </TableHead>
                        <TableHead className="text-[10px] font-extrabold uppercase tracking-[0.08em] text-muted-foreground">
                          NID / Document
                        </TableHead>
                        <TableHead className="text-[10px] font-extrabold uppercase tracking-[0.08em] text-muted-foreground">
                          Status
                        </TableHead>
                        <TableHead className="text-[10px] font-extrabold uppercase tracking-[0.08em] text-muted-foreground">
                          Submitted
                        </TableHead>
                        <TableHead className="pr-5 text-right text-[10px] font-extrabold uppercase tracking-[0.08em] text-muted-foreground">
                          Actions
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredApps.map((app) => {
                        const appId = getId(app);
                        const userId = getAppUserId(app);
                        const applicant = app.user;
                        const name = applicant?.name ?? "Applicant";
                        return (
                          <TableRow
                            key={appId}
                            className="border-brand-border/50 hover:bg-[#fffaf4]"
                          >
                            <TableCell className="py-3 pl-5">
                              <div className="flex min-w-[190px] items-center gap-3">
                                <AdminAvatar
                                  src={
                                    applicant?.avatar ||
                                    applicant?.profileImage
                                  }
                                  name={name}
                                  className="size-10 text-xs"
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
                                {app.businessDescription || "No description"}
                              </p>
                            </TableCell>
                            <TableCell className="max-w-[150px] truncate text-[11px] text-muted-foreground">
                              {app.nidOrDocument || "Not provided"}
                            </TableCell>
                            <TableCell>
                              <AdminStatusBadge status={app.status} />
                            </TableCell>
                            <TableCell className="whitespace-nowrap text-[11px] text-muted-foreground">
                              {formatDate(app.createdAt)}
                            </TableCell>
                            <TableCell className="pr-5 text-right">
                              <div className="inline-flex flex-wrap justify-end gap-1.5">
                                {app.status === "pending" ? (
                                  <>
                                    <Button
                                      type="button"
                                      size="sm"
                                      onClick={() =>
                                        setApproveTarget({
                                          userId,
                                          name,
                                          businessName: app.businessName,
                                          app,
                                        })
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
                                        setRejectTarget({
                                          userId,
                                          name,
                                          businessName: app.businessName,
                                          app,
                                        })
                                      }
                                      className="h-8 rounded-lg border-red-200 px-2.5 text-[11px] font-extrabold text-red-600 hover:bg-red-50"
                                    >
                                      Reject
                                    </Button>
                                  </>
                                ) : null}
                                <Button
                                  type="button"
                                  size="sm"
                                  variant="outline"
                                  onClick={() => setSelectedAppId(appId)}
                                  className="h-8 gap-1 rounded-lg border-brand-border px-2.5 text-[11px] font-bold"
                                >
                                  <Eye
                                    aria-hidden="true"
                                    className="size-3.5"
                                  />
                                  View
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </div>

                <div className="grid gap-3 p-4 sm:grid-cols-2 lg:hidden">
                  {filteredApps.map((app) => {
                    const appId = getId(app);
                    const userId = getAppUserId(app);
                    const applicant = app.user;
                    const name = applicant?.name ?? "Applicant";
                    return (
                      <article
                        key={appId}
                        className="rounded-2xl border border-brand-border/75 bg-[#fffdfa] p-3.5"
                      >
                        <div className="flex items-start gap-3">
                          <AdminAvatar
                            src={applicant?.avatar || applicant?.profileImage}
                            name={name}
                            className="size-10 text-xs"
                          />
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-[13px] font-extrabold text-foreground">
                              {name}
                            </p>
                            <p className="truncate text-[11px] text-muted-foreground">
                              {applicant?.email ?? "—"}
                            </p>
                          </div>
                          <AdminStatusBadge status={app.status} />
                        </div>
                        <div className="mt-2.5 rounded-xl bg-secondary/60 px-2.5 py-2 text-[11px]">
                          <p className="font-extrabold text-brand-brown-dark">
                            {app.businessName}
                          </p>
                          <p className="mt-0.5 truncate text-muted-foreground">
                            Doc: {app.nidOrDocument || "Not provided"}
                          </p>
                        </div>
                        <div className="mt-2.5 grid grid-cols-2 gap-2">
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => setSelectedAppId(appId)}
                            className="h-8 gap-1 rounded-lg border-brand-border text-[11px] font-bold"
                          >
                            <Eye aria-hidden="true" className="size-3.5" />
                            View Details
                          </Button>
                          {app.status === "pending" ? (
                            <>
                              <Button
                                type="button"
                                size="sm"
                                onClick={() =>
                                  setApproveTarget({
                                    userId,
                                    name,
                                    businessName: app.businessName,
                                    app,
                                  })
                                }
                                className="h-8 rounded-lg bg-emerald-600 text-[11px] font-extrabold text-white hover:bg-emerald-700"
                              >
                                Approve
                              </Button>
                              <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                onClick={() =>
                                  setRejectTarget({
                                    userId,
                                    name,
                                    businessName: app.businessName,
                                    app,
                                  })
                                }
                                className="col-span-2 h-8 rounded-lg border-red-200 text-[11px] font-extrabold text-red-600 hover:bg-red-50"
                              >
                                Reject Application
                              </Button>
                            </>
                          ) : null}
                        </div>
                      </article>
                    );
                  })}
                </div>
              </>
            )}
          </>
        )}
      </section>

      {/* Seller account detail dialog */}
      <Dialog
        open={Boolean(selectedAccount)}
        onOpenChange={(open) => {
          if (!open) setSelectedAccountId(null);
        }}
      >
        <DialogContent className="max-h-[90vh] overflow-y-auto rounded-2xl border-brand-border bg-white sm:max-w-3xl">
          {selectedAccount ? (
            <SellerAccountDetails
              seller={selectedAccount}
              app={selectedAccountApp}
              listings={listingsFor(getId(selectedAccount))}
              orders={ordersFor(getId(selectedAccount))}
              onApprove={() =>
                setApproveTarget({
                  userId: getId(selectedAccount),
                  name: selectedAccount.name,
                  businessName: selectedAccount.businessName,
                  app: selectedAccountApp,
                })
              }
              onReject={() =>
                setRejectTarget({
                  userId: getId(selectedAccount),
                  name: selectedAccount.name,
                  businessName: selectedAccount.businessName,
                  app: selectedAccountApp,
                })
              }
              onToggleBan={() => setBanTarget(selectedAccount)}
              onClose={() => setSelectedAccountId(null)}
            />
          ) : null}
        </DialogContent>
      </Dialog>

      {/* Seller application detail dialog */}
      <Dialog
        open={Boolean(selectedApp)}
        onOpenChange={(open) => {
          if (!open) setSelectedAppId(null);
        }}
      >
        <DialogContent className="max-h-[90vh] overflow-y-auto rounded-2xl border-brand-border bg-white sm:max-w-2xl">
          {selectedApp ? (
            <SellerApplicationDetails
              app={selectedApp}
              account={sellers.find(
                (seller) => getId(seller) === getAppUserId(selectedApp)
              )}
              onApprove={() => {
                const userId = getAppUserId(selectedApp);
                setApproveTarget({
                  userId,
                  name: selectedApp.user?.name ?? "Applicant",
                  businessName: selectedApp.businessName,
                  app: selectedApp,
                });
              }}
              onReject={() => {
                const userId = getAppUserId(selectedApp);
                setRejectTarget({
                  userId,
                  name: selectedApp.user?.name ?? "Applicant",
                  businessName: selectedApp.businessName,
                  app: selectedApp,
                });
              }}
              onClose={() => setSelectedAppId(null)}
            />
          ) : null}
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(approveTarget)}
        onOpenChange={(open) => {
          if (!open && !decisionBusy) setApproveTarget(null);
        }}
        title="Approve this seller?"
        description={
          approveTarget
            ? `${approveTarget.name} will become an approved seller for ${
                approveTarget.businessName || "their business"
              } and gain access to listing creation and the seller dashboard.`
            : ""
        }
        confirmLabel={decisionBusy ? "Approving..." : "Approve Seller"}
        onConfirm={() => void confirmApprove()}
      />

      <AdminReasonDialog
        key={rejectTarget?.userId ?? "reject-closed"}
        open={Boolean(rejectTarget)}
        onOpenChange={(open) => {
          if (!open && !decisionBusy) setRejectTarget(null);
        }}
        title="Reject this seller application?"
        description={
          rejectTarget
            ? `${rejectTarget.name}'s application for ${
                rejectTarget.businessName || "a seller account"
              } will be rejected. They can continue using Bechedaw as a buyer.`
            : ""
        }
        label="Rejection reason"
        placeholder="e.g. Business details or NID document could not be verified."
        confirmLabel={decisionBusy ? "Rejecting..." : "Reject Application"}
        busy={decisionBusy}
        destructive
        onConfirm={confirmReject}
      />

      <ConfirmDialog
        open={Boolean(banTarget)}
        onOpenChange={(open) => {
          if (!open && !banBusy) setBanTarget(null);
        }}
        title={
          banTarget?.isBanned
            ? "Restore this seller account?"
            : "Suspend this seller account?"
        }
        description={
          banTarget
            ? banTarget.isBanned
              ? `${banTarget.name} will regain access to Bechedaw and their seller dashboard.`
              : `${banTarget.name} will be blocked from signing in, listing items and managing orders until restored.`
            : ""
        }
        confirmLabel={
          banBusy
            ? "Updating..."
            : banTarget?.isBanned
              ? "Restore Seller"
              : "Suspend Seller"
        }
        destructive={!banTarget?.isBanned}
        onConfirm={() => void confirmBan()}
      />
    </div>
  );
}

function SellerAccountDetails({
  seller,
  app,
  listings,
  orders,
  onApprove,
  onReject,
  onToggleBan,
  onClose,
}: {
  seller: ApiUser;
  app?: ApiSellerApplication;
  listings: ApiListing[];
  orders: ApiOrder[];
  onApprove: () => void;
  onReject: () => void;
  onToggleBan: () => void;
  onClose: () => void;
}) {
  const status = resolveSellerStatus(seller, app);
  const paidOrders = orders.filter(isOrderPaid);
  const totalRevenue = paidOrders.reduce((sum, order) => sum + order.amount, 0);
  const activeListings = listings.filter(
    (item) => item.status === "approved" || item.status === "active"
  ).length;
  const soldListings = listings.filter((item) => item.status === "sold").length;

  return (
    <>
      <DialogHeader>
        <div className="flex items-start gap-3 pr-6">
          <AdminAvatar
            src={seller.profileImage || seller.avatar}
            name={seller.name}
            className="size-12 text-sm"
          />
          <div className="min-w-0">
            <DialogTitle className="text-lg font-extrabold tracking-[-0.02em] text-foreground">
              {seller.businessName || seller.name}
            </DialogTitle>
            <DialogDescription className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
              <span className="inline-flex items-center gap-1">
                <Mail aria-hidden="true" className="size-3.5" />
                {seller.email}
              </span>
              <span>{seller.name}</span>
            </DialogDescription>
            <div className="mt-2 flex flex-wrap gap-1.5">
              <AdminStatusBadge status={status} />
              <AdminStatusBadge
                status={seller.isBanned ? "banned" : "active"}
                label={seller.isBanned ? "Suspended" : "Active"}
              />
              <span className="inline-flex items-center rounded-full bg-secondary px-2.5 py-1 text-[10px] font-extrabold text-brand-brown-dark">
                Seller Account
              </span>
            </div>
          </div>
        </div>
      </DialogHeader>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl border border-brand-border/75 bg-[#fffdfa] p-3">
          <p className="text-[10px] font-extrabold uppercase tracking-[0.08em] text-muted-foreground">
            Contact & Account
          </p>
          <div className="mt-2 space-y-1.5 text-[11px]">
            <p className="flex items-start gap-2 text-foreground">
              <Phone
                aria-hidden="true"
                className="mt-0.5 size-3.5 shrink-0 text-brand-orange"
              />
              {seller.phone || "No phone number"}
            </p>
            <p className="flex items-start gap-2 text-foreground">
              <MapPin
                aria-hidden="true"
                className="mt-0.5 size-3.5 shrink-0 text-brand-orange"
              />
              {seller.address || "No address provided"}
            </p>
            <p className="flex items-start gap-2 text-muted-foreground">
              <CalendarDays
                aria-hidden="true"
                className="mt-0.5 size-3.5 shrink-0 text-brand-orange"
              />
              Joined {seller.createdAt ? formatDate(seller.createdAt) : "—"}
            </p>
            <p className="break-all font-mono text-[10px] text-muted-foreground">
              ID: {getId(seller)}
            </p>
          </div>
        </div>

        <div className="rounded-xl border border-brand-border/75 bg-[#fffdfa] p-3">
          <p className="text-[10px] font-extrabold uppercase tracking-[0.08em] text-muted-foreground">
            Business Profile
          </p>
          <div className="mt-2 space-y-1.5 text-[11px]">
            <p className="flex items-center gap-1.5 font-bold text-foreground">
              <Store
                aria-hidden="true"
                className="size-3.5 text-brand-orange"
              />
              {seller.businessName || app?.businessName || "No business name"}
            </p>
            <p className="leading-relaxed text-muted-foreground">
              {seller.businessDescription ||
                app?.businessDescription ||
                "No business description provided."}
            </p>
            {app?.nidOrDocument ? (
              <p className="truncate text-muted-foreground">
                NID / Document: {app.nidOrDocument}
              </p>
            ) : null}
            {app?.rejectionReason ? (
              <p className="rounded-lg border border-red-200 bg-red-50 px-2.5 py-1.5 text-red-700">
                Rejection reason: {app.rejectionReason}
              </p>
            ) : null}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        <div className="rounded-xl border border-brand-border/75 bg-white p-2.5">
          <p className="text-[10px] font-bold uppercase tracking-[0.06em] text-muted-foreground">
            Listings
          </p>
          <p className="mt-1 text-base font-extrabold text-foreground">
            {listings.length}
          </p>
          <p className="text-[10px] text-muted-foreground">
            {activeListings} active • {soldListings} sold
          </p>
        </div>
        <div className="rounded-xl border border-brand-border/75 bg-white p-2.5">
          <p className="text-[10px] font-bold uppercase tracking-[0.06em] text-muted-foreground">
            Total Sales
          </p>
          <p className="mt-1 text-base font-extrabold text-foreground">
            {paidOrders.length}
          </p>
          <p className="text-[10px] text-muted-foreground">
            {orders.length} orders received
          </p>
        </div>
        <div className="rounded-xl border border-brand-border/75 bg-white p-2.5">
          <p className="text-[10px] font-bold uppercase tracking-[0.06em] text-muted-foreground">
            Revenue
          </p>
          <p className="mt-1 text-base font-extrabold text-brand-brown-dark">
            {formatPrice(totalRevenue)}
          </p>
          <p className="text-[10px] text-muted-foreground">From paid orders</p>
        </div>
        <div className="rounded-xl border border-brand-border/75 bg-white p-2.5">
          <p className="text-[10px] font-bold uppercase tracking-[0.06em] text-muted-foreground">
            Application
          </p>
          <p className="mt-1 text-base font-extrabold capitalize text-foreground">
            {app?.status ?? (status === "approved" ? "Verified" : status)}
          </p>
          <p className="text-[10px] text-muted-foreground">
            {app?.createdAt ? formatDate(app.createdAt) : "Directly approved"}
          </p>
        </div>
      </div>

      <div className="grid gap-3 lg:grid-cols-2">
        <div className="rounded-xl border border-brand-border/75">
          <div className="flex items-center justify-between gap-2 border-b border-brand-border/70 px-3.5 py-2.5">
            <p className="flex items-center gap-1.5 text-xs font-extrabold text-foreground">
              <Package
                aria-hidden="true"
                className="size-3.5 text-brand-orange"
              />
              Seller Listings
            </p>
            <span className="text-[10px] font-bold text-muted-foreground">
              {listings.length} total
            </span>
          </div>
          {listings.length === 0 ? (
            <p className="px-4 py-7 text-center text-xs text-muted-foreground">
              This seller has not created any listings yet.
            </p>
          ) : (
            <div className="max-h-56 overflow-auto">
              <Table>
                <TableHeader>
                  <TableRow className="border-brand-border/60 hover:bg-transparent">
                    <TableHead className="pl-3.5 text-[10px] font-extrabold uppercase tracking-[0.08em] text-muted-foreground">
                      Listing
                    </TableHead>
                    <TableHead className="text-[10px] font-extrabold uppercase tracking-[0.08em] text-muted-foreground">
                      Price
                    </TableHead>
                    <TableHead className="pr-3.5 text-[10px] font-extrabold uppercase tracking-[0.08em] text-muted-foreground">
                      Status
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {listings.slice(0, 12).map((item) => (
                    <TableRow key={getId(item)}>
                      <TableCell className="py-2 pl-3.5">
                        <div className="flex items-center gap-2">
                          <AdminThumb
                            src={item.images?.[0]}
                            alt={item.title}
                            className="size-8 rounded-lg"
                            icon={Package}
                          />
                          <div className="min-w-0">
                            <p className="max-w-[150px] truncate text-[11px] font-bold text-foreground">
                              {item.title}
                            </p>
                            <p className="text-[9px] text-muted-foreground">
                              {formatDate(item.createdAt)}
                            </p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="whitespace-nowrap text-[11px] font-extrabold text-foreground">
                        {formatPrice(item.price)}
                      </TableCell>
                      <TableCell className="pr-3.5">
                        <AdminStatusBadge status={item.status} />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </div>

        <div className="rounded-xl border border-brand-border/75">
          <div className="flex items-center justify-between gap-2 border-b border-brand-border/70 px-3.5 py-2.5">
            <p className="flex items-center gap-1.5 text-xs font-extrabold text-foreground">
              <ShoppingBag
                aria-hidden="true"
                className="size-3.5 text-brand-orange"
              />
              Seller Sales
            </p>
            <span className="text-[10px] font-bold text-muted-foreground">
              {orders.length} total
            </span>
          </div>
          {orders.length === 0 ? (
            <p className="px-4 py-7 text-center text-xs text-muted-foreground">
              This seller has no sales yet.
            </p>
          ) : (
            <div className="max-h-56 overflow-auto">
              <Table>
                <TableHeader>
                  <TableRow className="border-brand-border/60 hover:bg-transparent">
                    <TableHead className="pl-3.5 text-[10px] font-extrabold uppercase tracking-[0.08em] text-muted-foreground">
                      Order
                    </TableHead>
                    <TableHead className="text-[10px] font-extrabold uppercase tracking-[0.08em] text-muted-foreground">
                      Buyer
                    </TableHead>
                    <TableHead className="text-[10px] font-extrabold uppercase tracking-[0.08em] text-muted-foreground">
                      Amount
                    </TableHead>
                    <TableHead className="pr-3.5 text-[10px] font-extrabold uppercase tracking-[0.08em] text-muted-foreground">
                      Status
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {orders.slice(0, 12).map((order) => {
                    const orderId = getId(order);
                    const buyer = getBuyerInfo(order);
                    return (
                      <TableRow key={orderId}>
                        <TableCell className="py-2 pl-3.5">
                          <p className="max-w-[130px] truncate text-[11px] font-bold text-foreground">
                            {getOrderListingTitle(order)}
                          </p>
                          <p className="font-mono text-[9px] text-muted-foreground">
                            #{orderId.slice(-6).toUpperCase()} •{" "}
                            {formatDate(order.createdAt)}
                          </p>
                        </TableCell>
                        <TableCell className="max-w-[100px] truncate text-[11px] text-muted-foreground">
                          {buyer.name}
                        </TableCell>
                        <TableCell className="whitespace-nowrap text-[11px] font-extrabold text-foreground">
                          {formatPrice(order.amount)}
                        </TableCell>
                        <TableCell className="pr-3.5">
                          <div className="flex flex-wrap gap-1">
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
      </div>

      <DialogFooter className="gap-2 sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {status === "approved" ? (
            <Button
              type="button"
              variant="outline"
              onClick={onToggleBan}
              className={cn(
                "h-9 gap-1.5 rounded-xl text-xs font-bold",
                seller.isBanned
                  ? "border-emerald-200 text-emerald-700 hover:bg-emerald-50"
                  : "border-red-200 text-red-600 hover:bg-red-50"
              )}
            >
              {seller.isBanned ? (
                <RotateCcw aria-hidden="true" className="size-3.5" />
              ) : (
                <Ban aria-hidden="true" className="size-3.5" />
              )}
              {seller.isBanned ? "Restore Account" : "Suspend Account"}
            </Button>
          ) : null}
          {status === "pending" && !seller.isBanned ? (
            <>
              <Button
                type="button"
                onClick={onApprove}
                className="h-9 gap-1.5 rounded-xl bg-emerald-600 text-xs font-extrabold text-white hover:bg-emerald-700"
              >
                <UserCheck aria-hidden="true" className="size-3.5" />
                Approve Seller
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={onReject}
                className="h-9 gap-1.5 rounded-xl border-red-200 text-xs font-extrabold text-red-600 hover:bg-red-50"
              >
                <UserX aria-hidden="true" className="size-3.5" />
                Reject
              </Button>
            </>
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

function SellerApplicationDetails({
  app,
  account,
  onApprove,
  onReject,
  onClose,
}: {
  app: ApiSellerApplication;
  account?: ApiUser;
  onApprove: () => void;
  onReject: () => void;
  onClose: () => void;
}) {
  const applicant = app.user;
  const name = applicant?.name ?? "Applicant";

  return (
    <>
      <DialogHeader>
        <div className="flex items-start gap-3 pr-6">
          <AdminAvatar
            src={applicant?.avatar || applicant?.profileImage}
            name={name}
            className="size-12 text-sm"
          />
          <div className="min-w-0">
            <DialogTitle className="text-lg font-extrabold tracking-[-0.02em] text-foreground">
              {app.businessName}
            </DialogTitle>
            <DialogDescription className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
              <span className="inline-flex items-center gap-1">
                <Mail aria-hidden="true" className="size-3.5" />
                {applicant?.email ?? "No email"}
              </span>
              <span>{name}</span>
            </DialogDescription>
            <div className="mt-2 flex flex-wrap gap-1.5">
              <AdminStatusBadge status={app.status} />
              {account?.isBanned ? (
                <AdminStatusBadge status="banned" label="Account Suspended" />
              ) : null}
            </div>
          </div>
        </div>
      </DialogHeader>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl border border-brand-border/75 bg-[#fffdfa] p-3">
          <p className="text-[10px] font-extrabold uppercase tracking-[0.08em] text-muted-foreground">
            Business Details
          </p>
          <div className="mt-2 space-y-1.5 text-xs">
            <p className="font-extrabold text-foreground">
              {app.businessName}
            </p>
            <p className="leading-relaxed text-muted-foreground">
              {app.businessDescription || "No business description provided."}
            </p>
            <p className="flex items-start gap-2 text-muted-foreground">
              <FileText
                aria-hidden="true"
                className="mt-0.5 size-3.5 shrink-0 text-brand-orange"
              />
              <span className="break-all">
                NID / Document: {app.nidOrDocument || "Not provided"}
              </span>
            </p>
          </div>
        </div>

        <div className="rounded-xl border border-brand-border/75 bg-[#fffdfa] p-3">
          <p className="text-[10px] font-extrabold uppercase tracking-[0.08em] text-muted-foreground">
            Application Timeline
          </p>
          <div className="mt-2 space-y-1.5 text-[11px]">
            <p className="flex items-center gap-2 text-foreground">
              <Clock
                aria-hidden="true"
                className="size-3.5 shrink-0 text-brand-orange"
              />
              Submitted {formatDate(app.createdAt)}
            </p>
            <p className="flex items-center gap-2 text-muted-foreground">
              <CheckCircle2
                aria-hidden="true"
                className="size-3.5 shrink-0 text-brand-orange"
              />
              Status:{" "}
              <span className="font-bold capitalize text-foreground">
                {app.status}
              </span>
            </p>
            {applicant?.phone ? (
              <p className="flex items-center gap-2 text-muted-foreground">
                <Phone
                  aria-hidden="true"
                  className="size-3.5 shrink-0 text-brand-orange"
                />
                {applicant.phone}
              </p>
            ) : null}
            <p className="break-all font-mono text-[10px] text-muted-foreground">
              User ID: {getAppUserId(app)}
            </p>
          </div>
          {app.rejectionReason ? (
            <p className="mt-2 rounded-lg border border-red-200 bg-red-50 px-2.5 py-2 text-[11px] leading-relaxed text-red-700">
              <span className="font-extrabold">Rejection reason:</span>{" "}
              {app.rejectionReason}
            </p>
          ) : null}
          {app.status === "approved" && account ? (
            <p className="mt-2 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-2 text-[11px] leading-relaxed text-emerald-700">
              This applicant is an approved seller account.
            </p>
          ) : null}
        </div>
      </div>

      <DialogFooter className="gap-2">
        {app.status === "pending" ? (
          <>
            <Button
              type="button"
              variant="outline"
              onClick={onReject}
              className="h-9 gap-1.5 rounded-xl border-red-200 text-xs font-extrabold text-red-600 hover:bg-red-50"
            >
              <UserX aria-hidden="true" className="size-3.5" />
              Reject Application
            </Button>
            <Button
              type="button"
              onClick={onApprove}
              className="h-9 gap-1.5 rounded-xl bg-emerald-600 text-xs font-extrabold text-white hover:bg-emerald-700"
            >
              <UserCheck aria-hidden="true" className="size-3.5" />
              Approve Seller
            </Button>
          </>
        ) : null}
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
