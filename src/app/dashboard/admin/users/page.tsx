"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Ban,
  CalendarDays,
  Eye,
  Mail,
  MapPin,
  Package,
  Phone,
  RefreshCw,
  Search,
  ShieldCheck,
  ShoppingBag,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import { toast } from "sonner";
import ConfirmDialog from "@/components/dashboard/ConfirmDialog";
import {
  AdminAvatar,
  AdminErrorState,
  AdminStatusBadge,
  AdminThumb,
  adminInputClass,
  adminPanelClass,
} from "@/components/dashboard/admin/AdminUi";
import EmptyState from "@/components/shared/EmptyState";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
import { getOrderBuyerId } from "@/lib/seller";
import { cn } from "@/lib/utils";
import {
  dashboardApi,
  getId,
  getOrderListingImage,
  getOrderListingTitle,
  type ApiOrder,
  type ApiUser,
} from "@/services/dashboardApi";

type RoleFilter = "all" | "user" | "seller";
type StatusFilter = "all" | "active" | "banned";

const ROLE_FILTERS: { value: RoleFilter; label: string }[] = [
  { value: "all", label: "All Accounts" },
  { value: "user", label: "Buyers" },
  { value: "seller", label: "Sellers" },
];

function roleLabel(role: ApiUser["role"]) {
  if (role === "seller") return "Seller";
  if (role === "admin") return "Admin";
  return "Buyer";
}

function UsersLoading() {
  return (
    <div className="space-y-4" aria-label="Loading users">
      <div className={`${adminPanelClass} p-4 sm:p-5`}>
        <div className="flex flex-wrap gap-2">
          {Array.from({ length: 3 }).map((_, index) => (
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
                <div className="h-2.5 w-1/3 animate-pulse rounded bg-secondary" />
              </div>
              <div className="h-6 w-16 animate-pulse rounded-full bg-secondary" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<ApiUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<RoleFilter>("all");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [busyId, setBusyId] = useState<string | null>(null);

  const [detailsTarget, setDetailsTarget] = useState<ApiUser | null>(null);
  const [userOrders, setUserOrders] = useState<ApiOrder[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [ordersError, setOrdersError] = useState<string | null>(null);
  const orderRequestRef = useRef(0);

  const [banTarget, setBanTarget] = useState<ApiUser | null>(null);
  const [promoteTarget, setPromoteTarget] = useState<ApiUser | null>(null);

  useEffect(() => {
    let active = true;

    dashboardApi
      .getAllUsers()
      .then((items) => {
        if (!active) return;
        setUsers(items.filter((user) => user.role !== "admin"));
        setError(null);
      })
      .catch((err) => {
        if (!active) return;
        const message =
          err instanceof Error ? err.message : "Could not load users.";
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

  const counts = useMemo(
    () => ({
      user: users.filter((user) => user.role === "user").length,
      seller: users.filter((user) => user.role === "seller").length,
      banned: users.filter((user) => user.isBanned).length,
    }),
    [users]
  );

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return users.filter((user) => {
      if (roleFilter !== "all" && user.role !== roleFilter) return false;
      if (statusFilter === "active" && user.isBanned) return false;
      if (statusFilter === "banned" && !user.isBanned) return false;
      if (!query) return true;
      return (
        user.name.toLowerCase().includes(query) ||
        user.email.toLowerCase().includes(query) ||
        (user.businessName ?? "").toLowerCase().includes(query) ||
        (user.phone ?? "").toLowerCase().includes(query)
      );
    });
  }, [users, roleFilter, statusFilter, search]);

  const hasActiveFilters =
    roleFilter !== "all" || statusFilter !== "all" || search.trim().length > 0;

  function clearFilters() {
    setRoleFilter("all");
    setStatusFilter("all");
    setSearch("");
  }

  async function openDetails(user: ApiUser) {
    const requestId = orderRequestRef.current + 1;
    orderRequestRef.current = requestId;
    setDetailsTarget(user);
    setUserOrders([]);
    setOrdersError(null);
    setOrdersLoading(true);
    try {
      const allOrders = await dashboardApi.getOrders("type=all&limit=100");
      if (orderRequestRef.current !== requestId) return;
      const userId = getId(user);
      setUserOrders(
        allOrders.filter((order) => getOrderBuyerId(order) === userId)
      );
    } catch (err) {
      if (orderRequestRef.current !== requestId) return;
      setOrdersError(
        err instanceof Error ? err.message : "Could not load user orders."
      );
    } finally {
      if (orderRequestRef.current === requestId) setOrdersLoading(false);
    }
  }

  async function confirmBan() {
    if (!banTarget) return;
    const id = getId(banTarget);
    const nextBanned = !banTarget.isBanned;
    setBusyId(id);
    try {
      await dashboardApi.banUser(id, nextBanned);
      setUsers((prev) =>
        prev.map((user) =>
          getId(user) === id ? { ...user, isBanned: nextBanned } : user
        )
      );
      setDetailsTarget((prev) =>
        prev && getId(prev) === id ? { ...prev, isBanned: nextBanned } : prev
      );
      toast.success(
        nextBanned
          ? `${banTarget.name} has been banned.`
          : `${banTarget.name} has been unbanned.`
      );
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not update user status."
      );
    } finally {
      setBusyId(null);
      setBanTarget(null);
    }
  }

  async function confirmPromote() {
    if (!promoteTarget) return;
    const id = getId(promoteTarget);
    setBusyId(id);
    try {
      await dashboardApi.promoteToSeller(id);
      setUsers((prev) =>
        prev.map((user) =>
          getId(user) === id
            ? {
                ...user,
                role: "seller",
                sellerStatus: "approved",
                sellerApplicationStatus: "approved",
                isSellerApproved: true,
              }
            : user
        )
      );
      setDetailsTarget((prev) =>
        prev && getId(prev) === id
          ? {
              ...prev,
              role: "seller",
              sellerStatus: "approved",
              isSellerApproved: true,
            }
          : prev
      );
      toast.success(`${promoteTarget.name} is now an approved seller.`);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not promote user."
      );
    } finally {
      setBusyId(null);
      setPromoteTarget(null);
    }
  }

  if (loading) {
    return <UsersLoading />;
  }

  if (error) {
    return (
      <AdminErrorState
        title="Could not load users"
        message={error}
        onRetry={retryLoad}
      />
    );
  }

  if (users.length === 0) {
    return (
      <EmptyState
        icon={Users}
        title="No user accounts yet"
        description="Buyers and sellers will appear here as soon as they create accounts on Bechedaw.com."
      />
    );
  }

  return (
    <div className="space-y-4">
      <section className={`${adminPanelClass} overflow-hidden`}>
        <div className="flex flex-col gap-4 border-b border-brand-border/70 p-4 sm:p-5 xl:flex-row xl:items-center xl:justify-between">
          <div
            role="group"
            aria-label="Filter users by role"
            className="flex flex-wrap items-center gap-1.5"
          >
            {ROLE_FILTERS.map((option) => {
              const active = roleFilter === option.value;
              const count =
                option.value === "all"
                  ? users.length
                  : option.value === "user"
                    ? counts.user
                    : counts.seller;
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setRoleFilter(option.value)}
                  aria-pressed={active}
                  className={cn(
                    "cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-extrabold transition-colors",
                    active
                      ? "border-brand-brown-dark bg-brand-brown-dark text-white"
                      : "border-brand-border bg-white text-brand-brown-dark hover:border-brand-orange/50 hover:bg-[#fff5e8]"
                  )}
                >
                  {option.label}{" "}
                  <span
                    className={cn(
                      "ml-0.5 text-[10px]",
                      active ? "text-white/75" : "text-muted-foreground"
                    )}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
            <select
              aria-label="Filter users by account status"
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(event.target.value as StatusFilter)
              }
              className="h-10 cursor-pointer rounded-xl border border-brand-border bg-white px-3 text-xs font-bold text-foreground outline-none transition-colors focus:border-brand-brown focus:ring-2 focus:ring-brand-orange/20"
            >
              <option value="all">All Statuses</option>
              <option value="active">Active Accounts</option>
              <option value="banned">Banned Accounts ({counts.banned})</option>
            </select>

            <div className="relative">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground/80"
              />
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search name, email, phone..."
                aria-label="Search users"
                className={cn(adminInputClass, "h-10 w-full pl-9 pr-9 sm:w-64")}
              />
              {search ? (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  aria-label="Clear user search"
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
              aria-label="Refresh users"
              className="h-10 w-10 shrink-0 rounded-xl border-brand-border bg-white p-0"
            >
              <RefreshCw aria-hidden="true" className="size-4" />
            </Button>
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-5 py-14 text-center">
            <span className="grid size-12 place-items-center rounded-2xl bg-secondary text-brand-brown-dark">
              <Search aria-hidden="true" className="size-5" />
            </span>
            <p className="mt-3 text-sm font-extrabold text-foreground">
              No users match your filters
            </p>
            <p className="mt-1 max-w-xs text-xs leading-relaxed text-muted-foreground">
              Try a different search term or clear the filters to see all
              accounts again.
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
            <div className="hidden overflow-x-auto lg:block">
              <Table>
                <TableHeader>
                  <TableRow className="border-brand-border/60 hover:bg-transparent">
                    <TableHead className="pl-5 text-[10px] font-extrabold uppercase tracking-[0.08em] text-muted-foreground">
                      User
                    </TableHead>
                    <TableHead className="text-[10px] font-extrabold uppercase tracking-[0.08em] text-muted-foreground">
                      Role
                    </TableHead>
                    <TableHead className="text-[10px] font-extrabold uppercase tracking-[0.08em] text-muted-foreground">
                      Contact
                    </TableHead>
                    <TableHead className="text-[10px] font-extrabold uppercase tracking-[0.08em] text-muted-foreground">
                      Status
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
                  {filtered.map((user) => {
                    const id = getId(user);
                    const isBusy = busyId === id;
                    return (
                      <TableRow
                        key={id}
                        className="border-brand-border/50 hover:bg-[#fffaf4]"
                      >
                        <TableCell className="py-3 pl-5">
                          <div className="flex min-w-[200px] items-center gap-3">
                            <AdminAvatar
                              src={user.profileImage || user.avatar}
                              name={user.name}
                              className="size-10 text-xs"
                            />
                            <div className="min-w-0">
                              <p className="max-w-[200px] truncate text-[13px] font-bold text-foreground">
                                {user.name}
                              </p>
                              <p className="max-w-[200px] truncate text-[11px] text-muted-foreground">
                                {user.email}
                              </p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <span
                            className={cn(
                              "inline-flex rounded-full border px-2.5 py-1 text-[10px] font-extrabold",
                              user.role === "seller"
                                ? "border-brand-orange/30 bg-[#fff4e5] text-brand-brown-dark"
                                : "border-brand-border bg-secondary text-brand-brown-dark"
                            )}
                          >
                            {roleLabel(user.role)}
                          </span>
                        </TableCell>
                        <TableCell className="text-[11px] text-muted-foreground">
                          <p>{user.phone || "No phone"}</p>
                          <p className="max-w-[160px] truncate">
                            {user.address || "No address"}
                          </p>
                        </TableCell>
                        <TableCell>
                          <div className="flex flex-wrap gap-1.5">
                            <AdminStatusBadge
                              status={user.isBanned ? "banned" : "active"}
                            />
                            {user.role === "seller" ? (
                              <AdminStatusBadge
                                status={user.sellerStatus ?? "pending"}
                              />
                            ) : null}
                          </div>
                        </TableCell>
                        <TableCell className="whitespace-nowrap text-[11px] text-muted-foreground">
                          {user.createdAt ? formatDate(user.createdAt) : "—"}
                        </TableCell>
                        <TableCell className="pr-5 text-right">
                          <div className="inline-flex flex-wrap justify-end gap-1.5">
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              onClick={() => void openDetails(user)}
                              className="h-8 gap-1 rounded-lg border-brand-border px-2.5 text-[11px] font-bold"
                            >
                              <Eye aria-hidden="true" className="size-3.5" />
                              View
                            </Button>
                            {user.role === "user" ? (
                              <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                disabled={isBusy || user.isBanned}
                                onClick={() => setPromoteTarget(user)}
                                className="h-8 gap-1 rounded-lg border-brand-orange/40 bg-[#fff7ee] px-2.5 text-[11px] font-bold text-brand-brown-dark hover:bg-[#ffeed8]"
                              >
                                <UserPlus
                                  aria-hidden="true"
                                  className="size-3.5"
                                />
                                Promote
                              </Button>
                            ) : null}
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              disabled={isBusy}
                              onClick={() => setBanTarget(user)}
                              className={cn(
                                "h-8 gap-1 rounded-lg px-2.5 text-[11px] font-bold",
                                user.isBanned
                                  ? "border-emerald-200 text-emerald-700 hover:bg-emerald-50"
                                  : "border-red-200 text-red-600 hover:bg-red-50"
                              )}
                            >
                              {isBusy ? (
                                <Spinner className="size-3.5" />
                              ) : (
                                <Ban
                                  aria-hidden="true"
                                  className="size-3.5"
                                />
                              )}
                              {user.isBanned ? "Unban" : "Ban"}
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>

            {/* Mobile / tablet cards */}
            <div className="grid gap-3 p-4 sm:grid-cols-2 lg:hidden">
              {filtered.map((user) => {
                const id = getId(user);
                const isBusy = busyId === id;
                return (
                  <article
                    key={id}
                    className="rounded-2xl border border-brand-border/75 bg-[#fffdfa] p-3.5"
                  >
                    <div className="flex items-start gap-3">
                      <AdminAvatar
                        src={user.profileImage || user.avatar}
                        name={user.name}
                        className="size-11 text-xs"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[13px] font-extrabold text-foreground">
                          {user.name}
                        </p>
                        <p className="truncate text-[11px] text-muted-foreground">
                          {user.email}
                        </p>
                        <div className="mt-2 flex flex-wrap items-center gap-1.5">
                          <span className="inline-flex rounded-full bg-secondary px-2 py-0.5 text-[10px] font-extrabold text-brand-brown-dark">
                            {roleLabel(user.role)}
                          </span>
                          <AdminStatusBadge
                            status={user.isBanned ? "banned" : "active"}
                          />
                          {user.role === "seller" ? (
                            <AdminStatusBadge
                              status={user.sellerStatus ?? "pending"}
                            />
                          ) : null}
                        </div>
                      </div>
                    </div>

                    <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 border-t border-brand-border/60 pt-2.5 text-[11px] text-muted-foreground">
                      {user.phone ? (
                        <span className="inline-flex items-center gap-1">
                          <Phone aria-hidden="true" className="size-3" />
                          {user.phone}
                        </span>
                      ) : null}
                      {user.createdAt ? (
                        <span className="inline-flex items-center gap-1">
                          <CalendarDays
                            aria-hidden="true"
                            className="size-3"
                          />
                          {formatDate(user.createdAt)}
                        </span>
                      ) : null}
                    </div>

                    <div className="mt-3 grid grid-cols-2 gap-2">
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => void openDetails(user)}
                        className="h-8 gap-1.5 rounded-lg border-brand-border text-[11px] font-bold"
                      >
                        <Eye aria-hidden="true" className="size-3.5" />
                        View Details
                      </Button>
                      {user.role === "user" ? (
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          disabled={isBusy || user.isBanned}
                          onClick={() => setPromoteTarget(user)}
                          className="h-8 gap-1.5 rounded-lg border-brand-orange/40 bg-[#fff7ee] text-[11px] font-bold text-brand-brown-dark hover:bg-[#ffeed8]"
                        >
                          <UserPlus
                            aria-hidden="true"
                            className="size-3.5"
                          />
                          Promote
                        </Button>
                      ) : null}
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        disabled={isBusy}
                        onClick={() => setBanTarget(user)}
                        className={cn(
                          "h-8 gap-1.5 rounded-lg text-[11px] font-bold",
                          user.role === "user" ? "" : "col-span-2",
                          user.isBanned
                            ? "border-emerald-200 text-emerald-700 hover:bg-emerald-50"
                            : "border-red-200 text-red-600 hover:bg-red-50"
                        )}
                      >
                        {isBusy ? (
                          <Spinner className="size-3.5" />
                        ) : (
                          <Ban aria-hidden="true" className="size-3.5" />
                        )}
                        {user.isBanned ? "Unban User" : "Ban User"}
                      </Button>
                    </div>
                  </article>
                );
              })}
            </div>
          </>
        )}
      </section>

      {/* User details dialog */}
      <Dialog
        open={Boolean(detailsTarget)}
        onOpenChange={(open) => {
          if (!open) {
            setDetailsTarget(null);
            orderRequestRef.current += 1;
          }
        }}
      >
        <DialogContent className="max-h-[90vh] overflow-y-auto rounded-2xl border-brand-border bg-white sm:max-w-2xl">
          {detailsTarget ? (
            <>
              <DialogHeader>
                <div className="flex items-start gap-3 pr-6">
                  <AdminAvatar
                    src={
                      detailsTarget.profileImage || detailsTarget.avatar
                    }
                    name={detailsTarget.name}
                    className="size-12 text-sm"
                  />
                  <div className="min-w-0">
                    <DialogTitle className="text-lg font-extrabold tracking-[-0.02em] text-foreground">
                      {detailsTarget.name}
                    </DialogTitle>
                    <DialogDescription className="mt-1 flex flex-wrap items-center gap-1.5 text-xs">
                      <span className="inline-flex items-center gap-1">
                        <Mail aria-hidden="true" className="size-3.5" />
                        {detailsTarget.email}
                      </span>
                    </DialogDescription>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      <span className="inline-flex rounded-full bg-secondary px-2.5 py-1 text-[10px] font-extrabold text-brand-brown-dark">
                        {roleLabel(detailsTarget.role)}
                      </span>
                      <AdminStatusBadge
                        status={detailsTarget.isBanned ? "banned" : "active"}
                      />
                      {detailsTarget.role === "seller" ? (
                        <AdminStatusBadge
                          status={detailsTarget.sellerStatus ?? "pending"}
                        />
                      ) : null}
                    </div>
                  </div>
                </div>
              </DialogHeader>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-brand-border/75 bg-[#fffdfa] p-3">
                  <p className="text-[10px] font-extrabold uppercase tracking-[0.08em] text-muted-foreground">
                    Account Details
                  </p>
                  <div className="mt-2 space-y-1.5 text-xs">
                    <p className="flex items-start gap-2 text-foreground">
                      <Phone
                        aria-hidden="true"
                        className="mt-0.5 size-3.5 shrink-0 text-brand-orange"
                      />
                      {detailsTarget.phone || "No phone number"}
                    </p>
                    <p className="flex items-start gap-2 text-foreground">
                      <MapPin
                        aria-hidden="true"
                        className="mt-0.5 size-3.5 shrink-0 text-brand-orange"
                      />
                      {detailsTarget.address || "No address provided"}
                    </p>
                    <p className="flex items-start gap-2 text-muted-foreground">
                      <CalendarDays
                        aria-hidden="true"
                        className="mt-0.5 size-3.5 shrink-0 text-brand-orange"
                      />
                      Joined{" "}
                      {detailsTarget.createdAt
                        ? formatDate(detailsTarget.createdAt)
                        : "—"}
                    </p>
                    <p className="break-all font-mono text-[10px] text-muted-foreground">
                      ID: {getId(detailsTarget)}
                    </p>
                  </div>
                </div>

                <div className="rounded-xl border border-brand-border/75 bg-[#fffdfa] p-3">
                  <p className="text-[10px] font-extrabold uppercase tracking-[0.08em] text-muted-foreground">
                    {detailsTarget.role === "seller"
                      ? "Seller Profile"
                      : "Marketplace Activity"}
                  </p>
                  {detailsTarget.role === "seller" ? (
                    <div className="mt-2 space-y-1.5 text-xs">
                      <p className="flex items-center gap-1.5 font-bold text-foreground">
                        <ShieldCheck
                          aria-hidden="true"
                          className="size-3.5 text-brand-orange"
                        />
                        {detailsTarget.businessName || "No business name"}
                      </p>
                      <p className="leading-relaxed text-muted-foreground">
                        {detailsTarget.businessDescription ||
                          "No business description provided."}
                      </p>
                    </div>
                  ) : (
                    <div className="mt-2 space-y-1.5 text-xs text-muted-foreground">
                      <p className="flex items-center gap-1.5">
                        <ShoppingBag
                          aria-hidden="true"
                          className="size-3.5 text-brand-orange"
                        />
                        {userOrders.length}{" "}
                        {userOrders.length === 1 ? "order" : "orders"} placed
                      </p>
                      <p className="leading-relaxed">
                        {detailsTarget.isBanned
                          ? "This account is currently banned from signing in."
                          : "Account is active and can buy listings on the marketplace."}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              <div className="rounded-xl border border-brand-border/75">
                <div className="flex items-center justify-between gap-2 border-b border-brand-border/70 px-3.5 py-2.5">
                  <p className="text-xs font-extrabold text-foreground">
                    Orders Placed
                  </p>
                  <span className="text-[10px] font-bold text-muted-foreground">
                    {userOrders.length} total
                  </span>
                </div>
                {ordersLoading ? (
                  <div className="flex items-center justify-center gap-2 px-4 py-8 text-xs text-muted-foreground">
                    <Spinner className="size-4 text-brand-brown-dark" />
                    Loading orders...
                  </div>
                ) : ordersError ? (
                  <div className="px-4 py-6 text-center">
                    <p className="text-xs font-semibold text-red-600">
                      {ordersError}
                    </p>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => void openDetails(detailsTarget)}
                      className="mt-3 h-8 gap-1.5 rounded-lg border-brand-border text-[11px] font-bold"
                    >
                      <RefreshCw
                        aria-hidden="true"
                        className="size-3.5"
                      />
                      Try Again
                    </Button>
                  </div>
                ) : userOrders.length === 0 ? (
                  <p className="px-4 py-7 text-center text-xs text-muted-foreground">
                    This user has not placed any orders yet.
                  </p>
                ) : (
                  <div className="max-h-64 overflow-auto">
                    <Table>
                      <TableHeader>
                        <TableRow className="border-brand-border/60 hover:bg-transparent">
                          <TableHead className="pl-3.5 text-[10px] font-extrabold uppercase tracking-[0.08em] text-muted-foreground">
                            Listing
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
                        {userOrders.map((order) => {
                          const orderId = getId(order);
                          const title = getOrderListingTitle(order);
                          return (
                            <TableRow key={orderId}>
                              <TableCell className="py-2.5 pl-3.5">
                                <div className="flex items-center gap-2">
                                  <AdminThumb
                                    src={getOrderListingImage(order)}
                                    alt={title}
                                    className="size-8 rounded-lg"
                                    icon={Package}
                                  />
                                  <div className="min-w-0">
                                    <p className="max-w-[180px] truncate text-[11px] font-bold text-foreground">
                                      {title}
                                    </p>
                                    <p className="font-mono text-[9px] text-muted-foreground">
                                      #{orderId.slice(-8).toUpperCase()} •{" "}
                                      {formatDate(order.createdAt)}
                                    </p>
                                  </div>
                                </div>
                              </TableCell>
                              <TableCell className="whitespace-nowrap text-[11px] font-extrabold text-foreground">
                                {formatPrice(order.amount)}
                              </TableCell>
                              <TableCell className="pr-3.5">
                                <div className="flex flex-wrap gap-1">
                                  <AdminStatusBadge
                                    status={order.paymentStatus}
                                  />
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

              <DialogFooter className="gap-2">
                {detailsTarget.role === "user" && !detailsTarget.isBanned ? (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      const target = detailsTarget;
                      setDetailsTarget(null);
                      setPromoteTarget(target);
                    }}
                    className="h-9 gap-1.5 rounded-xl border-brand-orange/40 bg-[#fff7ee] text-xs font-bold text-brand-brown-dark hover:bg-[#ffeed8]"
                  >
                    <UserPlus aria-hidden="true" className="size-3.5" />
                    Promote to Seller
                  </Button>
                ) : null}
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setDetailsTarget(null);
                    orderRequestRef.current += 1;
                  }}
                  className="h-9 rounded-xl border-brand-border text-xs font-bold"
                >
                  Close
                </Button>
              </DialogFooter>
            </>
          ) : null}
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(banTarget)}
        onOpenChange={(open) => !open && setBanTarget(null)}
        title={
          banTarget?.isBanned ? "Unban this user?" : "Ban this user account?"
        }
        description={
          banTarget
            ? banTarget.isBanned
              ? `${banTarget.name} will regain access to their account and the marketplace.`
              : `${banTarget.name} will be blocked from signing in and using the marketplace immediately.`
            : ""
        }
        confirmLabel={banTarget?.isBanned ? "Unban User" : "Ban User"}
        destructive={!banTarget?.isBanned}
        onConfirm={() => void confirmBan()}
      />

      <ConfirmDialog
        open={Boolean(promoteTarget)}
        onOpenChange={(open) => !open && setPromoteTarget(null)}
        title="Promote to Seller?"
        description={
          promoteTarget
            ? `${promoteTarget.name} will become an approved seller and gain access to listing creation and the seller dashboard.`
            : ""
        }
        confirmLabel="Promote Seller"
        onConfirm={() => void confirmPromote()}
      />
    </div>
  );
}
