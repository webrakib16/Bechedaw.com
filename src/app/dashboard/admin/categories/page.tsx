"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
  Check,
  Eye,
  EyeOff,
  FolderKanban,
  Layers,
  Package,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { toast } from "sonner";
import ConfirmDialog from "@/components/dashboard/ConfirmDialog";
import {
  AdminErrorState,
  AdminFieldError,
  AdminStatCard,
  AdminStatusBadge,
  AdminThumb,
  adminInputClass,
  adminPanelClass,
  adminTextareaClass,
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
import { Spinner } from "@/components/ui/spinner";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatDate } from "@/lib/format";
import { isValidHttpUrl } from "@/lib/seller";
import { cn } from "@/lib/utils";
import {
  dashboardApi,
  getId,
  type ApiCategory,
  type ApiListing,
} from "@/services/dashboardApi";

type CategoryFilter = "all" | "active" | "hidden";

function slugify(value: string) {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 100);
}

function CategoriesLoading() {
  return (
    <div className="space-y-5" aria-label="Loading categories">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="h-[104px] animate-pulse rounded-2xl border border-brand-border/60 bg-white/70"
          />
        ))}
      </div>
      <div className={`${adminPanelClass} p-4 sm:p-5`}>
        <div className="h-10 w-full max-w-sm animate-pulse rounded-xl bg-secondary" />
        <div className="mt-5 space-y-4">
          {Array.from({ length: 5 }).map((_, index) => (
            <div key={index} className="flex items-center gap-3">
              <div className="size-11 animate-pulse rounded-xl bg-secondary" />
              <div className="flex-1 space-y-2">
                <div className="h-3 w-1/4 animate-pulse rounded bg-secondary" />
                <div className="h-2.5 w-2/5 animate-pulse rounded bg-secondary" />
              </div>
              <div className="h-6 w-16 animate-pulse rounded-full bg-secondary" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<ApiCategory[]>([]);
  const [listings, setListings] = useState<ApiListing[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<CategoryFilter>("all");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<ApiCategory | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ApiCategory | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);

  useEffect(() => {
    let active = true;

    Promise.all([
      dashboardApi.getCategories(),
      dashboardApi.getAdminListings(),
    ])
      .then(([categoryItems, listingItems]) => {
        if (!active) return;
        setCategories(categoryItems);
        setListings(listingItems);
        setError(null);
      })
      .catch((err) => {
        if (!active) return;
        const message =
          err instanceof Error ? err.message : "Could not load categories.";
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

  const listingCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const listing of listings) {
      const categoryId = getId(listing.categoryId);
      if (!categoryId) continue;
      map.set(categoryId, (map.get(categoryId) ?? 0) + 1);
    }
    return map;
  }, [listings]);

  const sortedCategories = useMemo(
    () =>
      [...categories].sort(
        (a, b) =>
          (a.sortOrder ?? 0) - (b.sortOrder ?? 0) ||
          a.name.localeCompare(b.name)
      ),
    [categories]
  );

  const counts = useMemo(() => {
    const active = categories.filter((item) => item.isActive).length;
    return {
      all: categories.length,
      active,
      hidden: categories.length - active,
      assigned: listings.filter((item) => Boolean(getId(item.categoryId)))
        .length,
    };
  }, [categories, listings]);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return sortedCategories.filter((category) => {
      if (filter === "active" && !category.isActive) return false;
      if (filter === "hidden" && category.isActive) return false;
      if (!query) return true;
      return [category.name, category.slug, category.description ?? ""].some(
        (value) => value.toLowerCase().includes(query)
      );
    });
  }, [sortedCategories, filter, search]);

  const hasActiveFilters = filter !== "all" || search.trim().length > 0;

  function clearFilters() {
    setFilter("all");
    setSearch("");
  }

  function openCreate() {
    setEditing(null);
    setFormOpen(true);
  }

  function openEdit(category: ApiCategory) {
    setEditing(category);
    setFormOpen(true);
  }

  function handleSaved(saved: ApiCategory, isEdit: boolean) {
    setCategories((prev) =>
      isEdit
        ? prev.map((item) => (getId(item) === getId(saved) ? saved : item))
        : [...prev, saved]
    );
    setFormOpen(false);
    setEditing(null);
    toast.success(isEdit ? "Category updated successfully." : "Category created successfully.");
  }

  async function toggleActive(category: ApiCategory) {
    const id = getId(category);
    const next = !category.isActive;
    setBusyId(id);
    try {
      const updated = await dashboardApi.updateCategory(id, {
        isActive: next,
      });
      setCategories((prev) =>
        prev.map((item) =>
          getId(item) === id
            ? { ...item, ...(updated ?? {}), isActive: next }
            : item
        )
      );
      toast.success(
        next
          ? `"${category.name}" is now visible to buyers.`
          : `"${category.name}" is now hidden from the storefront.`
      );
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : "Could not update category status."
      );
    } finally {
      setBusyId(null);
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    const id = getId(deleteTarget);
    setDeleteBusy(true);
    try {
      await dashboardApi.deleteCategory(id);
      setCategories((prev) => prev.filter((item) => getId(item) !== id));
      toast.success(`"${deleteTarget.name}" deleted successfully.`);
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : "Cannot delete category while listings are attached."
      );
    } finally {
      setDeleteBusy(false);
      setDeleteTarget(null);
    }
  }

  if (loading) return <CategoriesLoading />;

  if (error) {
    return (
      <AdminErrorState
        title="Could not load categories"
        message={error}
        onRetry={retryLoad}
      />
    );
  }

  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <AdminStatCard
          label="Total Categories"
          value={counts.all}
          icon={FolderKanban}
          tone="amber"
          hint="Product categories on Bechedaw"
        />
        <AdminStatCard
          label="Active Categories"
          value={counts.active}
          icon={Eye}
          tone="green"
          hint="Visible for listings & browsing"
        />
        <AdminStatCard
          label="Hidden Categories"
          value={counts.hidden}
          icon={EyeOff}
          tone="gray"
          hint="Not shown to buyers or sellers"
        />
        <AdminStatCard
          label="Assigned Listings"
          value={counts.assigned}
          icon={Package}
          tone="blue"
          hint={`${listings.length} listings in total`}
        />
      </div>

      <section className={`${adminPanelClass} overflow-hidden`}>
        <div className="flex flex-col gap-4 border-b border-brand-border/70 p-4 sm:p-5 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex flex-wrap items-center gap-1.5">
            {(["all", "active", "hidden"] as const).map((value) => {
              const active = filter === value;
              return (
                <button
                  key={value}
                  type="button"
                  onClick={() => setFilter(value)}
                  aria-pressed={active}
                  className={cn(
                    "cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-extrabold capitalize transition-colors",
                    active
                      ? "border-brand-brown-dark bg-brand-brown-dark text-white"
                      : "border-brand-border bg-white text-brand-brown-dark hover:border-brand-orange/50 hover:bg-[#fff5e8]"
                  )}
                >
                  {value === "all"
                    ? "All Categories"
                    : value === "active"
                      ? "Active"
                      : "Hidden"}{" "}
                  <span
                    className={cn(
                      "ml-0.5 text-[10px]",
                      active ? "text-white/70" : "text-muted-foreground"
                    )}
                  >
                    {counts[value]}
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
                placeholder="Search categories or slugs..."
                aria-label="Search categories"
                className={cn(adminInputClass, "h-10 w-full pl-9 pr-9 sm:w-64")}
              />
              {search ? (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  aria-label="Clear category search"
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
              aria-label="Refresh categories"
              className="h-10 w-10 shrink-0 rounded-xl border-brand-border bg-white p-0"
            >
              <RefreshCw aria-hidden="true" className="size-4" />
            </Button>

            <Button
              type="button"
              onClick={openCreate}
              className="h-10 gap-1.5 rounded-xl bg-brand-brown-dark px-4 text-xs font-extrabold text-white hover:bg-[#5c2c06]"
            >
              <Plus aria-hidden="true" className="size-4" />
              Add Category
            </Button>
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-5 py-14 text-center">
            <span className="grid size-12 place-items-center rounded-2xl bg-secondary text-brand-brown-dark">
              <Layers aria-hidden="true" className="size-5" />
            </span>
            <p className="mt-3 text-sm font-extrabold text-foreground">
              {categories.length === 0
                ? "No categories created yet"
                : "No categories match your filters"}
            </p>
            <p className="mt-1 max-w-xs text-xs leading-relaxed text-muted-foreground">
              {categories.length === 0
                ? "Create your first category so sellers can organise listings on the marketplace."
                : "Try a different search term or clear the filters to see all categories."}
            </p>
            {categories.length === 0 ? (
              <Button
                type="button"
                onClick={openCreate}
                className="mt-4 h-9 gap-1.5 rounded-xl bg-brand-brown-dark px-4 text-xs font-extrabold text-white hover:bg-[#5c2c06]"
              >
                <Plus aria-hidden="true" className="size-4" />
                Add Category
              </Button>
            ) : hasActiveFilters ? (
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
            <div className="hidden overflow-x-auto lg:block">
              <Table>
                <TableHeader>
                  <TableRow className="border-brand-border/60 hover:bg-transparent">
                    <TableHead className="pl-5 text-[10px] font-extrabold uppercase tracking-[0.08em] text-muted-foreground">
                      Category
                    </TableHead>
                    <TableHead className="text-[10px] font-extrabold uppercase tracking-[0.08em] text-muted-foreground">
                      Description
                    </TableHead>
                    <TableHead className="text-[10px] font-extrabold uppercase tracking-[0.08em] text-muted-foreground">
                      Order
                    </TableHead>
                    <TableHead className="text-[10px] font-extrabold uppercase tracking-[0.08em] text-muted-foreground">
                      Listings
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
                  {filtered.map((category) => {
                    const id = getId(category);
                    const attached = listingCounts.get(id) ?? 0;
                    const isBusy = busyId === id;
                    return (
                      <TableRow
                        key={id}
                        className="border-brand-border/50 hover:bg-[#fffaf4]"
                      >
                        <TableCell className="py-3 pl-5">
                          <div className="flex min-w-[190px] max-w-[260px] items-center gap-3">
                            <AdminThumb
                              src={category.image}
                              alt={category.name}
                              className="size-11 rounded-xl"
                              icon={FolderKanban}
                            />
                            <div className="min-w-0">
                              <p className="truncate text-[13px] font-bold text-foreground">
                                {category.name}
                              </p>
                              <p className="truncate font-mono text-[10px] text-muted-foreground">
                                /{category.slug}
                              </p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="max-w-[260px]">
                          <p className="line-clamp-2 text-[11px] leading-relaxed text-muted-foreground">
                            {category.description || "No description"}
                          </p>
                        </TableCell>
                        <TableCell className="text-[11px] font-bold text-foreground">
                          {category.sortOrder ?? 0}
                        </TableCell>
                        <TableCell>
                          <span
                            className={cn(
                              "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-extrabold",
                              attached > 0
                                ? "bg-[#fdf0df] text-brand-brown-dark"
                                : "bg-secondary text-muted-foreground"
                            )}
                          >
                            <Package
                              aria-hidden="true"
                              className="size-3"
                            />
                            {attached}
                          </span>
                        </TableCell>
                        <TableCell>
                          <AdminStatusBadge
                            status={category.isActive ? "active" : "banned"}
                            label={category.isActive ? "Active" : "Hidden"}
                          />
                        </TableCell>
                        <TableCell className="pr-5 text-right">
                          <div className="inline-flex items-center justify-end gap-1.5">
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              onClick={() => openEdit(category)}
                              className="h-8 gap-1 rounded-lg border-brand-border px-2.5 text-[11px] font-bold"
                            >
                              <Pencil
                                aria-hidden="true"
                                className="size-3.5"
                              />
                              Edit
                            </Button>
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              disabled={isBusy}
                              onClick={() => void toggleActive(category)}
                              className={cn(
                                "h-8 gap-1 rounded-lg px-2.5 text-[11px] font-bold",
                                category.isActive
                                  ? "border-brand-border text-brand-brown-dark hover:bg-[#fff5e8]"
                                  : "border-emerald-200 text-emerald-700 hover:bg-emerald-50"
                              )}
                            >
                              {isBusy ? (
                                <Spinner className="size-3.5" />
                              ) : category.isActive ? (
                                <EyeOff
                                  aria-hidden="true"
                                  className="size-3.5"
                                />
                              ) : (
                                <Eye
                                  aria-hidden="true"
                                  className="size-3.5"
                                />
                              )}
                              {category.isActive ? "Hide" : "Show"}
                            </Button>
                            <Button
                              type="button"
                              size="icon-sm"
                              variant="outline"
                              disabled={attached > 0}
                              aria-label={
                                attached > 0
                                  ? `Cannot delete ${category.name}: ${attached} listings attached`
                                  : `Delete ${category.name}`
                              }
                              title={
                                attached > 0
                                  ? `Reassign or remove ${attached} listing${attached === 1 ? "" : "s"} first`
                                  : "Delete category"
                              }
                              onClick={() => setDeleteTarget(category)}
                              className="size-8 rounded-lg border-red-200 text-red-600 hover:bg-red-50 disabled:cursor-not-allowed disabled:border-brand-border disabled:text-muted-foreground/50"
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

            <div className="grid gap-3 p-4 sm:grid-cols-2 lg:hidden">
              {filtered.map((category) => {
                const id = getId(category);
                const attached = listingCounts.get(id) ?? 0;
                const isBusy = busyId === id;
                return (
                  <article
                    key={id}
                    className="rounded-2xl border border-brand-border/75 bg-[#fffdfa] p-3.5"
                  >
                    <div className="flex items-start gap-3">
                      <AdminThumb
                        src={category.image}
                        alt={category.name}
                        className="size-12 rounded-xl"
                        icon={FolderKanban}
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[13px] font-extrabold text-foreground">
                          {category.name}
                        </p>
                        <p className="truncate font-mono text-[10px] text-muted-foreground">
                          /{category.slug}
                        </p>
                        <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                          <AdminStatusBadge
                            status={category.isActive ? "active" : "banned"}
                            label={category.isActive ? "Active" : "Hidden"}
                          />
                          <span className="inline-flex items-center gap-1 rounded-full bg-secondary px-2 py-1 text-[10px] font-extrabold text-brand-brown-dark">
                            <Package
                              aria-hidden="true"
                              className="size-3"
                            />
                            {attached}{" "}
                            {attached === 1 ? "listing" : "listings"}
                          </span>
                        </div>
                      </div>
                    </div>

                    <p className="mt-2.5 line-clamp-2 text-[11px] leading-relaxed text-muted-foreground">
                      {category.description || "No description provided."}
                    </p>
                    <p className="mt-1.5 text-[10px] text-muted-foreground">
                      Sort order: {category.sortOrder ?? 0}
                      {category.createdAt
                        ? ` • Created ${formatDate(category.createdAt)}`
                        : ""}
                    </p>

                    <div className="mt-3 grid grid-cols-2 gap-2">
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => openEdit(category)}
                        className="h-8 gap-1.5 rounded-lg border-brand-border text-[11px] font-bold"
                      >
                        <Pencil aria-hidden="true" className="size-3.5" />
                        Edit
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        disabled={isBusy}
                        onClick={() => void toggleActive(category)}
                        className={cn(
                          "h-8 gap-1.5 rounded-lg text-[11px] font-bold",
                          category.isActive
                            ? "border-brand-border text-brand-brown-dark hover:bg-[#fff5e8]"
                            : "border-emerald-200 text-emerald-700 hover:bg-emerald-50"
                        )}
                      >
                        {isBusy ? (
                          <Spinner className="size-3.5" />
                        ) : category.isActive ? (
                          <EyeOff aria-hidden="true" className="size-3.5" />
                        ) : (
                          <Eye aria-hidden="true" className="size-3.5" />
                        )}
                        {category.isActive ? "Hide" : "Show"}
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        disabled={attached > 0}
                        onClick={() => setDeleteTarget(category)}
                        className="col-span-2 h-8 gap-1.5 rounded-lg border-red-200 text-[11px] font-bold text-red-600 hover:bg-red-50 disabled:cursor-not-allowed disabled:border-brand-border disabled:text-muted-foreground/50"
                      >
                        <Trash2 aria-hidden="true" className="size-3.5" />
                        {attached > 0
                          ? `Cannot Delete (${attached} listings attached)`
                          : "Delete Category"}
                      </Button>
                    </div>
                  </article>
                );
              })}
            </div>
          </>
        )}
      </section>

      {formOpen ? (
        <CategoryFormDialog
          key={editing ? getId(editing) : "new-category"}
          category={editing}
          onOpenChange={(open) => {
            if (!open) {
              setFormOpen(false);
              setEditing(null);
            }
          }}
          onSaved={handleSaved}
        />
      ) : null}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open && !deleteBusy) setDeleteTarget(null);
        }}
        title="Delete this category?"
        description={
          deleteTarget
            ? `"${deleteTarget.name}" will be permanently deleted. This action cannot be undone.`
            : ""
        }
        confirmLabel={deleteBusy ? "Deleting..." : "Delete Category"}
        destructive
        onConfirm={() => void confirmDelete()}
      />
    </div>
  );
}

type FormErrors = Partial<
  Record<"name" | "slug" | "description" | "image" | "sortOrder", string>
>;

function CategoryFormDialog({
  category,
  onOpenChange,
  onSaved,
}: {
  category: ApiCategory | null;
  onOpenChange: (open: boolean) => void;
  onSaved: (saved: ApiCategory, isEdit: boolean) => void;
}) {
  const isEdit = Boolean(category);
  const [name, setName] = useState(category?.name ?? "");
  const [slug, setSlug] = useState(category?.slug ?? "");
  const [slugEdited, setSlugEdited] = useState(Boolean(category));
  const [description, setDescription] = useState(category?.description ?? "");
  const [image, setImage] = useState(category?.image ?? "");
  const [sortOrder, setSortOrder] = useState(
    String(category?.sortOrder ?? 0)
  );
  const [isActive, setIsActive] = useState(category?.isActive ?? true);
  const [errors, setErrors] = useState<FormErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  function validate(): FormErrors {
    const next: FormErrors = {};
    const trimmedName = name.trim();
    const trimmedSlug = slug.trim().toLowerCase();
    const trimmedDescription = description.trim();
    const trimmedImage = image.trim();

    if (trimmedName.length < 2) {
      next.name = "Category name must be at least 2 characters.";
    } else if (trimmedName.length > 100) {
      next.name = "Category name must be 100 characters or fewer.";
    }

    if (!/^[a-z0-9-]+$/.test(trimmedSlug)) {
      next.slug = "Slug can only contain lowercase letters, numbers and hyphens.";
    } else if (trimmedSlug.length < 2 || trimmedSlug.length > 100) {
      next.slug = "Slug must be between 2 and 100 characters.";
    }

    if (trimmedDescription.length > 500) {
      next.description = "Description must be 500 characters or fewer.";
    }

    if (trimmedImage && !isValidHttpUrl(trimmedImage)) {
      next.image = "Enter a valid image URL starting with http:// or https://.";
    }

    const orderNumber = Number(sortOrder);
    if (
      sortOrder.trim() === "" ||
      !Number.isInteger(orderNumber) ||
      Math.abs(orderNumber) > 9999
    ) {
      next.sortOrder = "Sort order must be a whole number (e.g. 0, 1, 2).";
    }

    return next;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      setFormError("Please fix the highlighted fields.");
      return;
    }

    setFormError(null);
    setSaving(true);
    try {
      const payload: {
        name: string;
        slug: string;
        description: string;
        image?: string;
        isActive: boolean;
        sortOrder: number;
      } = {
        name: name.trim(),
        slug: slug.trim().toLowerCase(),
        description: description.trim(),
        isActive,
        sortOrder: Number(sortOrder),
      };
      const trimmedImage = image.trim();
      if (trimmedImage) payload.image = trimmedImage;

      const saved = isEdit && category
        ? await dashboardApi.updateCategory(getId(category), payload)
        : await dashboardApi.createCategory(payload);
      onSaved(saved, isEdit);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Could not save category.";
      setFormError(message);
      toast.error(message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!saving) onOpenChange(open);
      }}
    >
      <DialogContent className="max-h-[90vh] overflow-y-auto rounded-2xl border-brand-border bg-white sm:max-w-lg">
        <form onSubmit={(event) => void handleSubmit(event)} noValidate>
          <DialogHeader>
            <DialogTitle className="text-lg font-extrabold tracking-[-0.02em] text-foreground">
              {isEdit ? "Edit Category" : "Add New Category"}
            </DialogTitle>
            <DialogDescription className="text-xs leading-relaxed text-muted-foreground sm:text-sm">
              {isEdit
                ? "Update category details, image, sort order and storefront visibility."
                : "Create a category that sellers can use to organise their listings."}
            </DialogDescription>
          </DialogHeader>

          <div className="mt-4 grid gap-3.5">
            <div className="grid gap-3.5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="category-name"
                  className="mb-1.5 block text-xs font-extrabold uppercase tracking-[0.06em] text-brand-brown-dark"
                >
                  Category Name
                </label>
                <input
                  id="category-name"
                  value={name}
                  onChange={(event) => {
                    const value = event.target.value;
                    setName(value);
                    if (!slugEdited) setSlug(slugify(value));
                    if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
                  }}
                  maxLength={100}
                  placeholder="e.g. Sports Gear"
                  aria-invalid={Boolean(errors.name)}
                  className={cn(
                    adminInputClass,
                    "h-10",
                    errors.name && "border-red-300"
                  )}
                />
                <AdminFieldError id="category-name-error">
                  {errors.name}
                </AdminFieldError>
              </div>

              <div>
                <label
                  htmlFor="category-slug"
                  className="mb-1.5 block text-xs font-extrabold uppercase tracking-[0.06em] text-brand-brown-dark"
                >
                  Slug
                </label>
                <input
                  id="category-slug"
                  value={slug}
                  onChange={(event) => {
                    setSlugEdited(true);
                    setSlug(event.target.value.toLowerCase());
                    if (errors.slug) setErrors((prev) => ({ ...prev, slug: undefined }));
                  }}
                  maxLength={100}
                  placeholder="sports-gear"
                  aria-invalid={Boolean(errors.slug)}
                  className={cn(
                    adminInputClass,
                    "h-10 font-mono text-[13px]",
                    errors.slug && "border-red-300"
                  )}
                />
                <AdminFieldError id="category-slug-error">
                  {errors.slug}
                </AdminFieldError>
                <p className="mt-1 text-[10px] text-muted-foreground">
                  URL preview: /categories/{slug.trim().toLowerCase() || "slug"}
                </p>
              </div>
            </div>

            <div>
              <label
                htmlFor="category-description"
                className="mb-1.5 block text-xs font-extrabold uppercase tracking-[0.06em] text-brand-brown-dark"
              >
                Description
              </label>
              <textarea
                id="category-description"
                value={description}
                onChange={(event) => {
                  setDescription(event.target.value);
                  if (errors.description) {
                    setErrors((prev) => ({ ...prev, description: undefined }));
                  }
                }}
                rows={3}
                maxLength={500}
                placeholder="Short description shown on the categories page..."
                aria-invalid={Boolean(errors.description)}
                className={cn(
                  adminTextareaClass,
                  errors.description && "border-red-300"
                )}
              />
              <div className="mt-1 flex items-center justify-between gap-2">
                <AdminFieldError id="category-description-error">
                  {errors.description}
                </AdminFieldError>
                <span className="ml-auto text-[10px] text-muted-foreground">
                  {description.length}/500
                </span>
              </div>
            </div>

            <div className="grid gap-3.5 sm:grid-cols-[1.4fr_0.6fr]">
              <div>
                <label
                  htmlFor="category-image"
                  className="mb-1.5 block text-xs font-extrabold uppercase tracking-[0.06em] text-brand-brown-dark"
                >
                  Image URL{" "}
                  <span className="font-semibold normal-case text-muted-foreground">
                    (optional)
                  </span>
                </label>
                <input
                  id="category-image"
                  type="url"
                  value={image}
                  onChange={(event) => {
                    setImage(event.target.value);
                    if (errors.image) setErrors((prev) => ({ ...prev, image: undefined }));
                  }}
                  placeholder="https://images.unsplash.com/..."
                  aria-invalid={Boolean(errors.image)}
                  className={cn(
                    adminInputClass,
                    "h-10 text-[12px]",
                    errors.image && "border-red-300"
                  )}
                />
                <AdminFieldError id="category-image-error">
                  {errors.image}
                </AdminFieldError>
              </div>

              <div>
                <label
                  htmlFor="category-sort-order"
                  className="mb-1.5 block text-xs font-extrabold uppercase tracking-[0.06em] text-brand-brown-dark"
                >
                  Sort Order
                </label>
                <input
                  id="category-sort-order"
                  type="number"
                  step={1}
                  value={sortOrder}
                  onChange={(event) => {
                    setSortOrder(event.target.value);
                    if (errors.sortOrder) {
                      setErrors((prev) => ({ ...prev, sortOrder: undefined }));
                    }
                  }}
                  placeholder="0"
                  aria-invalid={Boolean(errors.sortOrder)}
                  className={cn(
                    adminInputClass,
                    "h-10",
                    errors.sortOrder && "border-red-300"
                  )}
                />
                <AdminFieldError id="category-sort-order-error">
                  {errors.sortOrder}
                </AdminFieldError>
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 rounded-xl border border-brand-border/75 bg-[#fffdfa] px-3.5 py-3">
              <div>
                <p className="text-xs font-extrabold text-foreground">
                  Active on storefront
                </p>
                <p className="mt-0.5 text-[11px] text-muted-foreground">
                  Inactive categories are hidden from sellers and buyers.
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={isActive}
                aria-label="Toggle category active status"
                onClick={() => setIsActive((prev) => !prev)}
                className={cn(
                  "relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors",
                  isActive ? "bg-emerald-500" : "bg-muted-foreground/30"
                )}
              >
                <span
                  className={cn(
                    "inline-flex size-4.5 items-center justify-center rounded-full bg-white text-emerald-600 shadow transition-transform",
                    isActive ? "translate-x-[1.45rem]" : "translate-x-1"
                  )}
                >
                  {isActive ? (
                    <Check aria-hidden="true" className="size-3" />
                  ) : null}
                </span>
              </button>
            </div>

            {image.trim() ? (
              <div className="flex items-center gap-3 rounded-xl border border-brand-border/75 bg-[#fffdfa] p-2.5">
                <AdminThumb
                  src={isValidHttpUrl(image.trim()) ? image.trim() : undefined}
                  alt="Category image preview"
                  className="size-12 rounded-lg"
                  icon={FolderKanban}
                />
                <div className="min-w-0">
                  <p className="text-[11px] font-extrabold text-foreground">
                    Image preview
                  </p>
                  <p className="truncate text-[10px] text-muted-foreground">
                    {isValidHttpUrl(image.trim())
                      ? image.trim()
                      : "Waiting for a valid image URL..."}
                  </p>
                </div>
              </div>
            ) : null}

            {formError ? (
              <p
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-semibold leading-relaxed text-red-700"
              >
                {formError}
              </p>
            ) : null}
          </div>

          <DialogFooter className="mt-5 gap-2">
            <Button
              type="button"
              variant="outline"
              disabled={saving}
              onClick={() => onOpenChange(false)}
              className="h-10 rounded-xl border-brand-border bg-white text-sm font-bold"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={saving}
              className="h-10 min-w-[8rem] gap-2 rounded-xl bg-brand-brown-dark text-sm font-extrabold text-white hover:bg-[#5c2c06]"
            >
              {saving ? <Spinner className="size-4" /> : null}
              {isEdit ? "Save Changes" : "Create Category"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
