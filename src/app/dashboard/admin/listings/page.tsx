"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  CalendarDays,
  Check,
  Eye,
  MapPin,
  Package,
  RefreshCw,
  Search,
  Star,
  Store,
  Trash2,
  X,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import ConfirmDialog from "@/components/dashboard/ConfirmDialog";
import AdminReasonDialog from "@/components/dashboard/admin/AdminReasonDialog";
import {
  AdminErrorState,
  AdminStatCard,
  AdminStatusBadge,
  AdminThumb,
  adminInputClass,
  adminPanelClass,
} from "@/components/dashboard/admin/AdminUi";
import ConditionBadge from "@/components/shared/ConditionBadge";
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
import {
  getListingCategoryName,
  listingStatusLabel,
  normalizeListingStatus,
} from "@/lib/seller";
import { cn } from "@/lib/utils";
import {
  dashboardApi,
  getId,
  getPersonName,
  type ApiCategory,
  type ApiListing,
} from "@/services/dashboardApi";

type ListingFilter = "all" | "pending" | "active" | "sold" | "rejected";
type SortOption = "newest" | "oldest" | "price_desc" | "price_asc" | "views";

const FILTERS: { value: ListingFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "active", label: "Active" },
  { value: "sold", label: "Sold" },
  { value: "rejected", label: "Rejected" },
];

function matchesFilter(item: ApiListing, filter: ListingFilter) {
  if (filter === "all") return true;
  return normalizeListingStatus(item.status) === filter;
}

function sellerNameOf(listing: ApiListing) {
  const seller = listing.sellerId;
  if (seller && typeof seller === "object") {
    return (
      seller.businessName ||
      seller.name ||
      seller.email ||
      "Seller"
    );
  }
  return getPersonName(seller, "Seller");
}

function ListingsLoading() {
  return (
    <div className="space-y-5" aria-label="Loading listings">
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
          {Array.from({ length: 5 }).map((_, index) => (
            <div
              key={index}
              className="h-8 w-20 animate-pulse rounded-full bg-secondary"
            />
          ))}
        </div>
        <div className="mt-5 space-y-4">
          {Array.from({ length: 6 }).map((_, index) => (
            <div key={index} className="flex items-center gap-3">
              <div className="size-11 animate-pulse rounded-xl bg-secondary" />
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

function AdminListingsContent({ initialQuery }: { initialQuery: string }) {
  const [listings, setListings] = useState<ApiListing[]>([]);
  const [categories, setCategories] = useState<ApiCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [search, setSearch] = useState(initialQuery);
  const [filter, setFilter] = useState<ListingFilter>("all");
  const [sort, setSort] = useState<SortOption>("newest");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ApiListing | null>(null);
  const [rejectTarget, setRejectTarget] = useState<ApiListing | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [rejectBusy, setRejectBusy] = useState(false);

  useEffect(() => {
    let active = true;

    Promise.all([
      dashboardApi.getAdminListings(),
      dashboardApi.getCategories(),
    ])
      .then(([listingItems, categoryItems]) => {
        if (!active) return;
        setListings(listingItems);
        setCategories(categoryItems);
        setError(null);
      })
      .catch((err) => {
        if (!active) return;
        const message =
          err instanceof Error ? err.message : "Could not load listings.";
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
      all: listings.length,
      pending: listings.filter((item) => item.status === "pending").length,
      active: listings.filter((item) =>
        ["approved", "active"].includes(item.status)
      ).length,
      sold: listings.filter((item) => item.status === "sold").length,
      rejected: listings.filter((item) => item.status === "rejected").length,
      featured: listings.filter((item) => item.isFeatured).length,
    }),
    [listings]
  );

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    const items = listings.filter((item) => {
      if (!matchesFilter(item, filter)) return false;
      if (!query) return true;
      return [
        item.title,
        item.location ?? "",
        getListingCategoryName(item, categories),
        sellerNameOf(item),
        item.description ?? "",
      ].some((value) => value.toLowerCase().includes(query));
    });

    return items.sort((a, b) => {
      switch (sort) {
        case "oldest":
          return (
            new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
          );
        case "price_desc":
          return b.price - a.price;
        case "price_asc":
          return a.price - b.price;
        case "views":
          return (b.views ?? 0) - (a.views ?? 0);
        default:
          return (
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          );
      }
    });
  }, [listings, filter, search, sort, categories]);

  const selected = selectedId
    ? listings.find((item) => getId(item) === selectedId) ?? null
    : null;

  const hasActiveFilters =
    filter !== "all" || search.trim().length > 0 || sort !== "newest";

  function clearFilters() {
    setFilter("all");
    setSearch("");
    setSort("newest");
  }

  async function approveListing(item: ApiListing) {
    const id = getId(item);
    setBusyId(id);
    try {
      const updated = await dashboardApi.approveListing(id);
      setListings((prev) =>
        prev.map((row) =>
          getId(row) === id
            ? {
                ...row,
                ...(updated ?? {}),
                status: "approved" as const,
                rejectionReason: undefined,
              }
            : row
        )
      );
      toast.success(`"${item.title}" is now live on the marketplace.`);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not approve listing."
      );
    } finally {
      setBusyId(null);
    }
  }

  async function confirmReject(reason: string) {
    if (!rejectTarget) return;
    const id = getId(rejectTarget);
    setRejectBusy(true);
    try {
      const updated = await dashboardApi.rejectListing(
        id,
        reason || undefined
      );
      setListings((prev) =>
        prev.map((row) =>
          getId(row) === id
            ? {
                ...row,
                ...(updated ?? {}),
                status: "rejected" as const,
                isFeatured: false,
                rejectionReason: reason || undefined,
              }
            : row
        )
      );
      toast.success(`"${rejectTarget.title}" was rejected.`);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not reject listing."
      );
    } finally {
      setRejectBusy(false);
      setRejectTarget(null);
    }
  }

  async function toggleFeatured(item: ApiListing) {
    const id = getId(item);
    const next = !item.isFeatured;
    setBusyId(id);
    try {
      await dashboardApi.toggleFeatureListing(id, next);
      setListings((prev) =>
        prev.map((row) =>
          getId(row) === id ? { ...row, isFeatured: next } : row
        )
      );
      toast.success(
        next
          ? `"${item.title}" is now featured.`
          : `"${item.title}" removed from featured.`
      );
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : "Could not update featured status."
      );
    } finally {
      setBusyId(null);
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    const targetId = getId(deleteTarget);
    setDeleteBusy(true);
    try {
      const result = await dashboardApi.deleteListing(targetId);
      if (result.archived) {
        setListings((prev) =>
          prev.map((row) =>
            getId(row) === targetId
              ? {
                  ...row,
                  status: "rejected" as const,
                  isFeatured: false,
                }
              : row
          )
        );
        toast.success(
          "Listing has existing orders, so it was archived to preserve order history."
        );
      } else {
        setListings((prev) =>
          prev.filter((row) => getId(row) !== targetId)
        );
        if (selectedId === targetId) setSelectedId(null);
        toast.success("Listing permanently deleted.");
      }
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not delete listing."
      );
    } finally {
      setDeleteBusy(false);
      setDeleteTarget(null);
    }
  }

  if (loading) return <ListingsLoading />;

  if (error) {
    return (
      <AdminErrorState
        title="Could not load marketplace listings"
        message={error}
        onRetry={retryLoad}
      />
    );
  }

  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <AdminStatCard
          label="Total Listings"
          value={counts.all}
          icon={Package}
          tone="amber"
          hint={`${counts.sold} sold • ${counts.rejected} rejected`}
        />
        <AdminStatCard
          label="Pending Review"
          value={counts.pending}
          icon={Eye}
          tone="blue"
          hint="Waiting for moderation"
        />
        <AdminStatCard
          label="Live Listings"
          value={counts.active}
          icon={Store}
          tone="green"
          hint="Visible on the marketplace"
        />
        <AdminStatCard
          label="Featured Listings"
          value={counts.featured}
          icon={Star}
          tone="amber"
          hint="Highlighted on the homepage"
        />
      </div>

      <section className={`${adminPanelClass} overflow-hidden`}>
        <div className="flex flex-col gap-4 border-b border-brand-border/70 p-4 sm:p-5 xl:flex-row xl:items-center xl:justify-between">
          <div
            role="group"
            aria-label="Filter listings by status"
            className="flex flex-wrap items-center gap-1.5"
          >
            {FILTERS.map((option) => {
              const active = filter === option.value;
              const count = counts[option.value];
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
                  {option.label}{" "}
                  <span
                    className={cn(
                      "ml-0.5 text-[10px]",
                      active ? "text-white/70" : "text-muted-foreground"
                    )}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
            <div className="relative">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground/80"
              />
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search title, category, seller, location..."
                aria-label="Search listings"
                className={cn(adminInputClass, "h-10 w-full pl-9 pr-9 sm:w-72")}
              />
              {search ? (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  aria-label="Clear listing search"
                  className="absolute right-3 top-1/2 grid size-5 -translate-y-1/2 cursor-pointer place-items-center rounded-full text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                >
                  <X aria-hidden="true" className="size-3.5" />
                </button>
              ) : null}
            </div>

            <select
              aria-label="Sort listings"
              value={sort}
              onChange={(event) => setSort(event.target.value as SortOption)}
              className="h-10 cursor-pointer rounded-xl border border-brand-border bg-white px-3 text-xs font-bold text-foreground outline-none transition-colors focus:border-brand-brown focus:ring-2 focus:ring-brand-orange/20"
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="views">Most Viewed</option>
            </select>

            <Button
              type="button"
              variant="outline"
              onClick={retryLoad}
              aria-label="Refresh listings"
              className="h-10 w-10 shrink-0 rounded-xl border-brand-border bg-white p-0"
            >
              <RefreshCw aria-hidden="true" className="size-4" />
            </Button>
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-5 py-14 text-center">
            <span className="grid size-12 place-items-center rounded-2xl bg-secondary text-brand-brown-dark">
              <Package aria-hidden="true" className="size-5" />
            </span>
            <p className="mt-3 text-sm font-extrabold text-foreground">
              {listings.length === 0
                ? "No listings on the marketplace yet"
                : "No listings match your filters"}
            </p>
            <p className="mt-1 max-w-xs text-xs leading-relaxed text-muted-foreground">
              {listings.length === 0
                ? "Listings created by sellers will appear here for moderation and approval."
                : "Try a different search term or clear the active filters to see all listings again."}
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
                      Listing
                    </TableHead>
                    <TableHead className="text-[10px] font-extrabold uppercase tracking-[0.08em] text-muted-foreground">
                      Seller
                    </TableHead>
                    <TableHead className="text-[10px] font-extrabold uppercase tracking-[0.08em] text-muted-foreground">
                      Price
                    </TableHead>
                    <TableHead className="text-[10px] font-extrabold uppercase tracking-[0.08em] text-muted-foreground">
                      Status
                    </TableHead>
                    <TableHead className="text-[10px] font-extrabold uppercase tracking-[0.08em] text-muted-foreground">
                      Featured
                    </TableHead>
                    <TableHead className="text-[10px] font-extrabold uppercase tracking-[0.08em] text-muted-foreground">
                      Listed
                    </TableHead>
                    <TableHead className="pr-5 text-right text-[10px] font-extrabold uppercase tracking-[0.08em] text-muted-foreground">
                      Actions
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.map((item) => {
                    const id = getId(item);
                    const isBusy = busyId === id;
                    const categoryName = getListingCategoryName(
                      item,
                      categories
                    );
                    const canFeature = ["approved", "active"].includes(
                      item.status
                    );
                    return (
                      <TableRow
                        key={id}
                        className="border-brand-border/50 hover:bg-[#fffaf4]"
                      >
                        <TableCell className="py-3 pl-5">
                          <div className="flex min-w-[240px] max-w-[320px] items-center gap-3">
                            <AdminThumb
                              src={item.images?.[0]}
                              alt={item.title}
                              className="size-12 rounded-xl"
                              icon={Package}
                            />
                            <div className="min-w-0">
                              <p className="truncate text-[13px] font-bold text-foreground">
                                {item.title}
                              </p>
                              <p className="mt-0.5 truncate text-[11px] text-muted-foreground">
                                {categoryName} • {item.location || "No location"}
                              </p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <p className="max-w-[130px] truncate text-[12px] font-bold text-foreground">
                            {sellerNameOf(item)}
                          </p>
                          <p className="max-w-[130px] truncate text-[10px] text-muted-foreground">
                            {typeof item.sellerId === "object" &&
                            item.sellerId?.email
                              ? item.sellerId.email
                              : "—"}
                          </p>
                        </TableCell>
                        <TableCell className="whitespace-nowrap text-[12px] font-extrabold text-foreground">
                          {formatPrice(item.price)}
                        </TableCell>
                        <TableCell>
                          <AdminStatusBadge
                            status={item.status}
                            label={listingStatusLabel(item.status)}
                          />
                        </TableCell>
                        <TableCell>
                          {item.isFeatured ? (
                            <span className="inline-flex items-center gap-1 rounded-full border border-brand-orange/35 bg-[#fff4e5] px-2.5 py-1 text-[10px] font-extrabold text-brand-brown-dark">
                              <Star
                                aria-hidden="true"
                                className="size-3 fill-brand-orange text-brand-orange"
                              />
                              Featured
                            </span>
                          ) : (
                            <span className="text-[11px] text-muted-foreground">
                              Standard
                            </span>
                          )}
                        </TableCell>
                        <TableCell className="whitespace-nowrap text-[11px] text-muted-foreground">
                          {formatDate(item.createdAt)}
                        </TableCell>
                        <TableCell className="pr-5 text-right">
                          <div className="inline-flex items-center justify-end gap-1">
                            <Button
                              type="button"
                              size="icon-sm"
                              variant="outline"
                              aria-label={`View ${item.title}`}
                              title="View details"
                              onClick={() => setSelectedId(id)}
                              className="size-8 rounded-lg border-brand-border"
                            >
                              <Eye aria-hidden="true" className="size-3.5" />
                            </Button>
                            {item.status === "pending" ||
                            item.status === "rejected" ? (
                              <Button
                                type="button"
                                size="icon-sm"
                                aria-label={`Approve ${item.title}`}
                                title="Approve listing"
                                disabled={isBusy}
                                onClick={() => void approveListing(item)}
                                className="size-8 rounded-lg bg-emerald-600 text-white hover:bg-emerald-700"
                              >
                                {isBusy ? (
                                  <Spinner className="size-3.5" />
                                ) : (
                                  <Check
                                    aria-hidden="true"
                                    className="size-3.5"
                                  />
                                )}
                              </Button>
                            ) : null}
                            {item.status === "pending" ||
                            item.status === "approved" ||
                            item.status === "active" ? (
                              <Button
                                type="button"
                                size="icon-sm"
                                variant="outline"
                                aria-label={`Reject ${item.title}`}
                                title="Reject listing"
                                disabled={isBusy}
                                onClick={() => setRejectTarget(item)}
                                className="size-8 rounded-lg border-red-200 text-red-600 hover:bg-red-50"
                              >
                                <XCircle
                                  aria-hidden="true"
                                  className="size-3.5"
                                />
                              </Button>
                            ) : null}
                            {canFeature || item.isFeatured ? (
                              <Button
                                type="button"
                                size="icon-sm"
                                variant="outline"
                                aria-label={
                                  item.isFeatured
                                    ? `Unfeature ${item.title}`
                                    : `Feature ${item.title}`
                                }
                                title={
                                  item.isFeatured
                                    ? "Remove from featured"
                                    : "Feature listing"
                                }
                                disabled={isBusy || !canFeature}
                                onClick={() => void toggleFeatured(item)}
                                className={cn(
                                  "size-8 rounded-lg",
                                  item.isFeatured
                                    ? "border-brand-orange/40 bg-[#fff4e5] text-brand-orange hover:bg-[#ffecd4]"
                                    : "border-brand-border text-muted-foreground"
                                )}
                              >
                                <Star
                                  aria-hidden="true"
                                  className={cn(
                                    "size-3.5",
                                    item.isFeatured
                                      ? "fill-brand-orange text-brand-orange"
                                      : ""
                                  )}
                                />
                              </Button>
                            ) : null}
                            <Button
                              type="button"
                              size="icon-sm"
                              variant="outline"
                              aria-label={`Delete ${item.title}`}
                              title="Delete listing"
                              onClick={() => setDeleteTarget(item)}
                              className="size-8 rounded-lg border-red-200 text-red-600 hover:bg-red-50"
                            >
                              <Trash2
                                aria-hidden="true"
                                className="size-3.5"
                              />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>

            <div className="grid gap-3 p-4 sm:grid-cols-2 xl:hidden">
              {filtered.map((item) => {
                const id = getId(item);
                const isBusy = busyId === id;
                const categoryName = getListingCategoryName(item, categories);
                const canFeature = ["approved", "active"].includes(
                  item.status
                );
                return (
                  <article
                    key={id}
                    className="flex flex-col rounded-2xl border border-brand-border/75 bg-[#fffdfa] p-3.5"
                  >
                    <div className="flex items-start gap-3">
                      <AdminThumb
                        src={item.images?.[0]}
                        alt={item.title}
                        className="size-14 rounded-xl"
                        icon={Package}
                      />
                      <div className="min-w-0 flex-1">
                        <p className="line-clamp-1 text-[13px] font-extrabold text-foreground">
                          {item.title}
                        </p>
                        <p className="mt-0.5 text-[11px] text-muted-foreground">
                          {categoryName} • {sellerNameOf(item)}
                        </p>
                        <p className="mt-1 text-[13px] font-extrabold text-brand-brown-dark">
                          {formatPrice(item.price)}
                        </p>
                        <div className="mt-1.5 flex flex-wrap gap-1.5">
                          <AdminStatusBadge
                            status={item.status}
                            label={listingStatusLabel(item.status)}
                          />
                          {item.isFeatured ? (
                            <span className="inline-flex items-center gap-1 rounded-full border border-brand-orange/35 bg-[#fff4e5] px-2 py-1 text-[10px] font-extrabold text-brand-brown-dark">
                              <Star
                                aria-hidden="true"
                                className="size-3 fill-brand-orange text-brand-orange"
                              />
                              Featured
                            </span>
                          ) : null}
                        </div>
                      </div>
                    </div>

                    <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] text-muted-foreground">
                      <span className="inline-flex items-center gap-1">
                        <MapPin aria-hidden="true" className="size-3" />
                        {item.location || "No location"}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <CalendarDays aria-hidden="true" className="size-3" />
                        {formatDate(item.createdAt)}
                      </span>
                    </div>

                    <div className="mt-3 grid grid-cols-2 gap-2 border-t border-brand-border/60 pt-3">
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => setSelectedId(id)}
                        className="h-8 gap-1.5 rounded-lg border-brand-border text-[11px] font-bold"
                      >
                        <Eye aria-hidden="true" className="size-3.5" />
                        View Details
                      </Button>
                      {item.status === "pending" ||
                      item.status === "rejected" ? (
                        <Button
                          type="button"
                          size="sm"
                          disabled={isBusy}
                          onClick={() => void approveListing(item)}
                          className="h-8 gap-1.5 rounded-lg bg-emerald-600 text-[11px] font-extrabold text-white hover:bg-emerald-700"
                        >
                          {isBusy ? (
                            <Spinner className="size-3.5" />
                          ) : (
                            <Check aria-hidden="true" className="size-3.5" />
                          )}
                          Approve
                        </Button>
                      ) : canFeature || item.isFeatured ? (
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          disabled={isBusy || !canFeature}
                          onClick={() => void toggleFeatured(item)}
                          className={cn(
                            "h-8 gap-1.5 rounded-lg text-[11px] font-bold",
                            item.isFeatured
                              ? "border-brand-orange/40 bg-[#fff4e5] text-brand-brown-dark"
                              : "border-brand-border"
                          )}
                        >
                          <Star
                            aria-hidden="true"
                            className={cn(
                              "size-3.5",
                              item.isFeatured
                                ? "fill-brand-orange text-brand-orange"
                                : ""
                            )}
                          />
                          {item.isFeatured ? "Unfeature" : "Feature"}
                        </Button>
                      ) : null}
                      {item.status === "pending" ||
                      item.status === "approved" ||
                      item.status === "active" ? (
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() => setRejectTarget(item)}
                          className="h-8 gap-1.5 rounded-lg border-red-200 text-[11px] font-extrabold text-red-600 hover:bg-red-50"
                        >
                          <XCircle aria-hidden="true" className="size-3.5" />
                          Reject
                        </Button>
                      ) : null}
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => setDeleteTarget(item)}
                        className={cn(
                          "h-8 gap-1.5 rounded-lg border-red-200 text-[11px] font-extrabold text-red-600 hover:bg-red-50",
                          item.status === "pending" ||
                            item.status === "rejected" ||
                            canFeature ||
                            item.isFeatured
                            ? ""
                            : "col-span-2"
                        )}
                      >
                        <Trash2 aria-hidden="true" className="size-3.5" />
                        Delete
                      </Button>
                    </div>
                  </article>
                );
              })}
            </div>
          </>
        )}
      </section>

      {/* Listing preview dialog */}
      <Dialog
        open={Boolean(selected)}
        onOpenChange={(open) => {
          if (!open) setSelectedId(null);
        }}
      >
        <DialogContent className="max-h-[90vh] overflow-y-auto rounded-2xl border-brand-border bg-white sm:max-w-2xl">
          {selected ? (
            <ListingDetails
              listing={selected}
              categoryName={getListingCategoryName(selected, categories)}
              busy={busyId === getId(selected)}
              onApprove={() => void approveListing(selected)}
              onReject={() => setRejectTarget(selected)}
              onToggleFeatured={() => void toggleFeatured(selected)}
              onDelete={() => setDeleteTarget(selected)}
              onClose={() => setSelectedId(null)}
            />
          ) : null}
        </DialogContent>
      </Dialog>

      <AdminReasonDialog
        key={rejectTarget ? getId(rejectTarget) : "reject-listing"}
        open={Boolean(rejectTarget)}
        onOpenChange={(open) => {
          if (!open && !rejectBusy) setRejectTarget(null);
        }}
        title="Reject this listing?"
        description={
          rejectTarget
            ? `"${rejectTarget.title}" will be rejected and removed from the public marketplace. The seller can edit and resubmit it.`
            : ""
        }
        label="Rejection reason"
        placeholder="e.g. Misleading photos, incomplete description or prohibited item."
        confirmLabel={rejectBusy ? "Rejecting..." : "Reject Listing"}
        busy={rejectBusy}
        destructive
        onConfirm={confirmReject}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open && !deleteBusy) setDeleteTarget(null);
        }}
        title="Delete this listing?"
        description={
          deleteTarget
            ? `"${deleteTarget.title}" will be removed permanently. If it has existing orders, it will only be archived so order history stays intact.`
            : ""
        }
        confirmLabel={deleteBusy ? "Deleting..." : "Delete Listing"}
        destructive
        onConfirm={() => void confirmDelete()}
      />
    </div>
  );
}

function ListingDetails({
  listing,
  categoryName,
  busy,
  onApprove,
  onReject,
  onToggleFeatured,
  onDelete,
  onClose,
}: {
  listing: ApiListing;
  categoryName: string;
  busy: boolean;
  onApprove: () => void;
  onReject: () => void;
  onToggleFeatured: () => void;
  onDelete: () => void;
  onClose: () => void;
}) {
  const canApprove =
    listing.status === "pending" || listing.status === "rejected";
  const canReject = ["pending", "approved", "active"].includes(listing.status);
  const canFeature = ["approved", "active"].includes(listing.status);
  const images = (listing.images ?? []).filter(Boolean);
  const seller =
    listing.sellerId && typeof listing.sellerId === "object"
      ? listing.sellerId
      : null;

  return (
    <>
      <DialogHeader>
        <DialogTitle className="pr-6 text-lg font-extrabold tracking-[-0.02em] text-foreground">
          {listing.title}
        </DialogTitle>
        <DialogDescription className="flex flex-wrap items-center gap-1.5 text-xs">
          <AdminStatusBadge
            status={listing.status}
            label={listingStatusLabel(listing.status)}
          />
          {listing.isFeatured ? (
            <span className="inline-flex items-center gap-1 rounded-full border border-brand-orange/35 bg-[#fff4e5] px-2.5 py-1 text-[10px] font-extrabold text-brand-brown-dark">
              <Star
                aria-hidden="true"
                className="size-3 fill-brand-orange text-brand-orange"
              />
              Featured
            </span>
          ) : null}
          <span className="font-mono text-[10px] text-muted-foreground">
            ID: {getId(listing)}
          </span>
        </DialogDescription>
      </DialogHeader>

      <div className="overflow-hidden rounded-2xl border border-brand-border/75 bg-secondary">
        <AdminThumb
          src={images[0]}
          alt={listing.title}
          className="aspect-[16/9] w-full rounded-none"
          icon={Package}
        />
      </div>
      {images.length > 1 ? (
        <div className="flex gap-2 overflow-x-auto pb-1">
          {images.slice(1, 6).map((image, index) => (
            <AdminThumb
              key={`${image.slice(0, 24)}-${index}`}
              src={image}
              alt={`${listing.title} image ${index + 2}`}
              className="size-16 shrink-0 rounded-xl border border-brand-border"
              icon={Package}
            />
          ))}
        </div>
      ) : null}

      <div className="grid gap-3 sm:grid-cols-[1.3fr_1fr]">
        <div className="rounded-xl border border-brand-border/75 bg-[#fffdfa] p-3">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-xl font-extrabold tracking-[-0.02em] text-brand-brown-dark">
              {formatPrice(listing.price)}
            </p>
            <ConditionBadge condition={listing.condition} />
          </div>
          <p className="mt-2 whitespace-pre-line text-xs leading-relaxed text-muted-foreground">
            {listing.description || "No description provided."}
          </p>
          {listing.rejectionReason ? (
            <p className="mt-2 rounded-lg border border-red-200 bg-red-50 px-2.5 py-2 text-[11px] leading-relaxed text-red-700">
              <span className="font-extrabold">Rejection reason:</span>{" "}
              {listing.rejectionReason}
            </p>
          ) : null}
        </div>

        <div className="space-y-2 rounded-xl border border-brand-border/75 bg-[#fffdfa] p-3 text-[11px]">
          <p className="text-[10px] font-extrabold uppercase tracking-[0.08em] text-muted-foreground">
            Listing Information
          </p>
          <p className="flex items-center gap-1.5 text-foreground">
            <Store aria-hidden="true" className="size-3.5 text-brand-orange" />
            {categoryName}
          </p>
          <p className="flex items-center gap-1.5 text-foreground">
            <MapPin
              aria-hidden="true"
              className="size-3.5 text-brand-orange"
            />
            {listing.location || "No location"}
          </p>
          <p className="flex items-center gap-1.5 text-muted-foreground">
            <CalendarDays
              aria-hidden="true"
              className="size-3.5 text-brand-orange"
            />
            Listed {formatDate(listing.createdAt)}
          </p>
          <p className="flex items-center gap-1.5 text-muted-foreground">
            <Eye aria-hidden="true" className="size-3.5 text-brand-orange" />
            {(listing.views ?? 0).toLocaleString()} views
          </p>
          <div className="border-t border-brand-border/70 pt-2">
            <p className="text-[10px] font-extrabold uppercase tracking-[0.08em] text-muted-foreground">
              Seller
            </p>
            <p className="mt-1 font-bold text-foreground">
              {sellerNameOf(listing)}
            </p>
            {seller?.email ? (
              <p className="truncate text-muted-foreground">{seller.email}</p>
            ) : null}
          </div>
        </div>
      </div>

      <DialogFooter className="flex-wrap gap-2 sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {canApprove ? (
            <Button
              type="button"
              disabled={busy}
              onClick={onApprove}
              className="h-9 gap-1.5 rounded-xl bg-emerald-600 text-xs font-extrabold text-white hover:bg-emerald-700"
            >
              {busy ? (
                <Spinner className="size-3.5" />
              ) : (
                <Check aria-hidden="true" className="size-3.5" />
              )}
              Approve
            </Button>
          ) : null}
          {canReject ? (
            <Button
              type="button"
              variant="outline"
              disabled={busy}
              onClick={onReject}
              className="h-9 gap-1.5 rounded-xl border-red-200 text-xs font-extrabold text-red-600 hover:bg-red-50"
            >
              <XCircle aria-hidden="true" className="size-3.5" />
              Reject
            </Button>
          ) : null}
          {canFeature || listing.isFeatured ? (
            <Button
              type="button"
              variant="outline"
              disabled={busy || !canFeature}
              onClick={onToggleFeatured}
              className={cn(
                "h-9 gap-1.5 rounded-xl text-xs font-bold",
                listing.isFeatured
                  ? "border-brand-orange/40 bg-[#fff4e5] text-brand-brown-dark"
                  : "border-brand-border text-foreground"
              )}
            >
              <Star
                aria-hidden="true"
                className={cn(
                  "size-3.5",
                  listing.isFeatured
                    ? "fill-brand-orange text-brand-orange"
                    : ""
                )}
              />
              {listing.isFeatured ? "Unfeature" : "Feature"}
            </Button>
          ) : null}
          <Button
            type="button"
            variant="outline"
            disabled={busy}
            onClick={onDelete}
            className="h-9 gap-1.5 rounded-xl border-red-200 text-xs font-bold text-red-600 hover:bg-red-50"
          >
            <Trash2 aria-hidden="true" className="size-3.5" />
            Delete
          </Button>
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

function AdminListingsWithParams() {
  const searchParams = useSearchParams();
  const query = searchParams.get("q") ?? "";
  return <AdminListingsContent key={query} initialQuery={query} />;
}

export default function AdminListingsPage() {
  return (
    <Suspense fallback={<ListingsLoading />}>
      <AdminListingsWithParams />
    </Suspense>
  );
}
