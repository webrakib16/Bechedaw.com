"use client";

import {
  Suspense,
  useEffect,
  useMemo,
  useState,
} from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  CalendarDays,
  Eye,
  MapPin,
  Package,
  PlusCircle,
  Search,
  Sparkles,
  Store,
  X,
} from "lucide-react";
import { toast } from "sonner";
import ConfirmDialog from "@/components/dashboard/ConfirmDialog";
import SellerListingMenu from "@/components/dashboard/seller/SellerListingMenu";
import {
  SellerErrorState,
  SellerStatusBadge,
  SellerThumb,
  sellerInputClass,
  sellerPanelClass,
} from "@/components/dashboard/seller/SellerUi";
import ConditionBadge from "@/components/shared/ConditionBadge";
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
import { getListingCategoryName, normalizeListingStatus } from "@/lib/seller";
import { cn } from "@/lib/utils";
import {
  dashboardApi,
  getId,
  type ApiCategory,
  type ApiListing,
} from "@/services/dashboardApi";

type ListingFilter = "all" | "active" | "pending" | "sold" | "rejected";

const FILTERS: { value: ListingFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "active", label: "Active" },
  { value: "pending", label: "Pending" },
  { value: "sold", label: "Sold" },
  { value: "rejected", label: "Rejected" },
];

function matchesFilter(item: ApiListing, filter: ListingFilter) {
  if (filter === "all") return true;
  return normalizeListingStatus(item.status) === filter;
}

function SellerListingsLoading() {
  return (
    <div className="space-y-4" aria-label="Loading your listings">
      <div className={`${sellerPanelClass} p-4 sm:p-5`}>
        <div className="flex flex-wrap gap-2">
          {Array.from({ length: 5 }).map((_, index) => (
            <div
              key={index}
              className="h-8 w-20 animate-pulse rounded-full bg-secondary"
            />
          ))}
        </div>
        <div className="mt-5 space-y-4">
          {Array.from({ length: 5 }).map((_, index) => (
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

function SellerListingsContent({ initialQuery }: { initialQuery: string }) {
  const [listings, setListings] = useState<ApiListing[]>([]);
  const [categories, setCategories] = useState<ApiCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState(initialQuery);
  const [filter, setFilter] = useState<ListingFilter>("all");
  const [deleteTarget, setDeleteTarget] = useState<ApiListing | null>(null);
  const [promotingId, setPromotingId] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;

    Promise.allSettled([
      dashboardApi.getMyListings(),
      dashboardApi.getCategories(),
    ]).then(([listingsRes, categoriesRes]) => {
      if (!active) return;
      if (listingsRes.status === "fulfilled") {
        setListings(listingsRes.value);
      } else {
        const message =
          listingsRes.reason instanceof Error
            ? listingsRes.reason.message
            : "Could not load your listings.";
        setError(message);
        toast.error(message);
      }
      if (categoriesRes.status === "fulfilled") {
        setCategories(categoriesRes.value);
      }
      setLoading(false);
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

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return listings.filter((item) => {
      if (!matchesFilter(item, filter)) return false;
      if (!query) return true;
      const category = getListingCategoryName(item, categories).toLowerCase();
      return (
        item.title.toLowerCase().includes(query) ||
        (item.location ?? "").toLowerCase().includes(query) ||
        category.includes(query)
      );
    });
  }, [listings, filter, search, categories]);

  const hasActiveFilters = filter !== "all" || search.trim().length > 0;

  function clearFilters() {
    setFilter("all");
    setSearch("");
  }

  async function handlePromote(item: ApiListing, isFeatured: boolean) {
    const targetId = getId(item);
    if (!targetId || promotingId) return;
    setPromotingId(targetId);
    try {
      const updated = await dashboardApi.promoteListing(targetId, isFeatured);
      setListings((prev) =>
        prev.map((entry) =>
          getId(entry) === targetId
            ? {
                ...entry,
                isFeatured: updated.isFeatured ?? isFeatured,
                status: updated.status ?? entry.status,
              }
            : entry
        )
      );
      toast.success(
        isFeatured
          ? "Listing promoted! It will now stand out in featured sections."
          : "Promotion removed from this listing."
      );
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Could not update listing promotion."
      );
    } finally {
      setPromotingId(null);
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    const targetId = getId(deleteTarget);
    try {
      const result = await dashboardApi.deleteListing(targetId);
      if (result.archived) {
        setListings((prev) =>
          prev.map((item) =>
            getId(item) === targetId
              ? { ...item, status: "rejected" as const, isFeatured: false }
              : item
          )
        );
        toast.success(
          "This listing has existing orders, so it was archived to keep order history intact."
        );
      } else {
        setListings((prev) => prev.filter((item) => getId(item) !== targetId));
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
    return <SellerListingsLoading />;
  }

  if (error) {
    return (
      <SellerErrorState
        title="Could not load your listings"
        message={error}
        onRetry={retryLoad}
      />
    );
  }

  if (listings.length === 0) {
    return (
      <EmptyState
        icon={Store}
        title="No listings yet"
        description="Create your first pre-owned listing to submit it for admin review and start selling on Bechedaw.com."
        actionLabel="Create Listing"
        actionHref="/dashboard/seller/listings/create"
      />
    );
  }

  return (
    <div className="space-y-4">
      <section className={`${sellerPanelClass} overflow-hidden`}>
        <div className="flex flex-col gap-4 border-b border-brand-border/70 p-4 sm:p-5 xl:flex-row xl:items-center xl:justify-between">
          <div
            role="group"
            aria-label="Filter listings by status"
            className="flex flex-wrap items-center gap-1.5"
          >
            {FILTERS.map((option) => {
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
                placeholder="Search title, category, location..."
                aria-label="Search your listings"
                className={cn(
                  sellerInputClass,
                  "h-10 w-full pl-9 pr-9 sm:w-64"
                )}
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

            <Button
              asChild
              className="h-10 shrink-0 gap-1.5 rounded-xl bg-brand-brown-dark px-4 text-xs font-extrabold text-white hover:bg-[#5c2c06]"
            >
              <Link href="/dashboard/seller/listings/create">
                <PlusCircle aria-hidden="true" className="size-4" />
                New Listing
              </Link>
            </Button>
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-5 py-14 text-center">
            <span className="grid size-12 place-items-center rounded-2xl bg-secondary text-brand-brown-dark">
              <Search aria-hidden="true" className="size-5" />
            </span>
            <p className="mt-3 text-sm font-extrabold text-foreground">
              No listings match your filters
            </p>
            <p className="mt-1 max-w-xs text-xs leading-relaxed text-muted-foreground">
              Try a different search term or clear the filters to see all of
              your listings again.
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
                      Listing
                    </TableHead>
                    <TableHead className="text-[10px] font-extrabold uppercase tracking-[0.08em] text-muted-foreground">
                      Price
                    </TableHead>
                    <TableHead className="text-[10px] font-extrabold uppercase tracking-[0.08em] text-muted-foreground">
                      Status
                    </TableHead>
                    <TableHead className="text-[10px] font-extrabold uppercase tracking-[0.08em] text-muted-foreground">
                      Views
                    </TableHead>
                    <TableHead className="text-[10px] font-extrabold uppercase tracking-[0.08em] text-muted-foreground">
                      Created
                    </TableHead>
                    <TableHead className="w-16 pr-5 text-right text-[10px] font-extrabold uppercase tracking-[0.08em] text-muted-foreground">
                      <span className="sr-only">Actions</span>
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.map((item) => {
                    const itemId = getId(item);
                    return (
                      <TableRow
                        key={itemId}
                        className="border-brand-border/50 hover:bg-[#fffaf4]"
                      >
                        <TableCell className="py-3 pl-5">
                          <div className="flex max-w-[420px] min-w-[260px] items-center gap-3">
                            <SellerThumb
                              src={item.images?.[0]}
                              alt={item.title}
                              className="size-11 rounded-xl"
                              icon={Package}
                            />
                            <div className="min-w-0">
                              <p className="truncate text-[13px] font-bold text-foreground">
                                {item.title}
                              </p>
                              <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px] text-muted-foreground">
                                <span className="inline-flex items-center rounded-full bg-secondary px-2 py-0.5 text-[10px] font-bold text-brand-brown-dark">
                                  {getListingCategoryName(item, categories)}
                                </span>
                                <ConditionBadge
                                  condition={item.condition}
                                  className="px-2 py-0.5 text-[0.58rem]"
                                />
                                {item.location ? (
                                  <span className="inline-flex items-center gap-1">
                                    <MapPin
                                      aria-hidden="true"
                                      className="size-3"
                                    />
                                    {item.location}
                                  </span>
                                ) : null}
                              </div>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="whitespace-nowrap text-[13px] font-extrabold text-foreground">
                          {formatPrice(item.price)}
                        </TableCell>
                        <TableCell>
                          <div className="flex flex-wrap items-center gap-1.5">
                            <SellerStatusBadge status={item.status} />
                            {item.isFeatured ? (
                              <span className="inline-flex items-center gap-1 rounded-full bg-brand-orange/15 px-2 py-0.5 text-[10px] font-extrabold text-brand-brown-dark">
                                <Sparkles aria-hidden="true" className="size-3" />
                                Featured
                              </span>
                            ) : null}
                          </div>
                        </TableCell>
                        <TableCell>
                          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
                            <Eye aria-hidden="true" className="size-3.5" />
                            {item.views ?? 0}
                          </span>
                        </TableCell>
                        <TableCell className="whitespace-nowrap text-xs text-muted-foreground">
                          {formatDate(item.createdAt)}
                        </TableCell>
                        <TableCell className="pr-5 text-right">
                          <SellerListingMenu
                            listing={item}
                            onDelete={setDeleteTarget}
                            onPromote={(target, isFeatured) =>
                              void handlePromote(target, isFeatured)
                            }
                            promoting={promotingId === itemId}
                          />
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>

            {/* Mobile / tablet cards */}
            <div className="grid gap-3 p-4 sm:grid-cols-2 lg:hidden">
              {filtered.map((item) => {
                const itemId = getId(item);
                return (
                  <article
                    key={itemId}
                    className="rounded-2xl border border-brand-border/75 bg-[#fffdfa] p-3.5"
                  >
                    <div className="flex items-start gap-3">
                      <SellerThumb
                        src={item.images?.[0]}
                        alt={item.title}
                        className="size-14 rounded-2xl"
                        icon={Package}
                      />
                      <div className="min-w-0 flex-1">
                        <p className="line-clamp-2 text-[13px] font-extrabold leading-snug text-foreground">
                          {item.title}
                        </p>
                        <p className="mt-1 text-[13px] font-extrabold text-brand-brown-dark">
                          {formatPrice(item.price)}
                        </p>
                        <div className="mt-2 flex flex-wrap items-center gap-1.5">
                          <SellerStatusBadge status={item.status} />
                          {item.isFeatured ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-brand-orange/15 px-2 py-0.5 text-[10px] font-extrabold text-brand-brown-dark">
                              <Sparkles aria-hidden="true" className="size-3" />
                              Featured
                            </span>
                          ) : null}
                          <ConditionBadge
                            condition={item.condition}
                            className="px-2 py-0.5 text-[0.58rem]"
                          />
                        </div>
                      </div>
                      <SellerListingMenu
                        listing={item}
                        onDelete={setDeleteTarget}
                        onPromote={(target, isFeatured) =>
                          void handlePromote(target, isFeatured)
                        }
                        promoting={promotingId === itemId}
                      />
                    </div>
                    <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-brand-border/60 pt-2.5 text-[11px] font-medium text-muted-foreground">
                      <span className="inline-flex items-center gap-1">
                        <Eye aria-hidden="true" className="size-3.5" />
                        {item.views ?? 0} views
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <CalendarDays
                          aria-hidden="true"
                          className="size-3.5"
                        />
                        {formatDate(item.createdAt)}
                      </span>
                      {item.location ? (
                        <span className="inline-flex items-center gap-1">
                          <MapPin aria-hidden="true" className="size-3.5" />
                          {item.location}
                        </span>
                      ) : null}
                    </div>
                  </article>
                );
              })}
            </div>
          </>
        )}
      </section>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Delete this listing?"
        description="This listing will be removed from your store. If it has existing orders, it will be archived instead so historical order records stay intact."
        confirmLabel="Delete Listing"
        destructive
        onConfirm={() => void confirmDelete()}
      />
    </div>
  );
}

function SellerListingsWithParams() {
  const searchParams = useSearchParams();
  const query = searchParams.get("q") ?? "";
  return <SellerListingsContent key={query} initialQuery={query} />;
}

export default function SellerListingsPage() {
  return (
    <Suspense fallback={<SellerListingsLoading />}>
      <SellerListingsWithParams />
    </Suspense>
  );
}
