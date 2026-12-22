import type { Metadata } from "next";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import PageHeader from "@/components/shared/PageHeader";
import { Button } from "@/components/ui/button";
import { getPopularCategories } from "@/services/categories.service";
import { getAllListings, searchListings } from "@/services/listings.service";
import BrowseFilters from "./_components/BrowseFilters";
import BrowseResultsClient from "./_components/BrowseResultsClient";

export const metadata: Metadata = {
  title: "Browse Listings — Bechedaw.com",
  description:
    "Search and filter approved pre-owned listings by category, condition, price and location.",
};

type PageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function getParam(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return value[0] ?? "";
  return value ?? "";
}

export default async function BrowsePage({ searchParams }: PageProps) {
  const params = await searchParams;
  const q = getParam(params.q);
  const category = getParam(params.category) || "all";
  const condition = getParam(params.condition) || "all";
  const location = getParam(params.location) || "all";
  const minPriceRaw = getParam(params.minPrice);
  const maxPriceRaw = getParam(params.maxPrice);
  const sort = (getParam(params.sort) || "newest") as
    | "newest"
    | "price-asc"
    | "price-desc"
    | "popular";
  const pageNum = Number(getParam(params.page)) || 1;

  const [categories, allListings, result] = await Promise.all([
    getPopularCategories(),
    getAllListings(),
    searchListings({
      q,
      category,
      condition,
      location,
      minPrice: minPriceRaw ? Number(minPriceRaw) : undefined,
      maxPrice: maxPriceRaw ? Number(maxPriceRaw) : undefined,
      sort,
      page: pageNum,
      limit: 12,
    }),
  ]);

  const locations = Array.from(
    new Set(allListings.map((item) => item.location))
  ).sort();

  function buildPageHref(nextPage: number) {
    const next = new URLSearchParams();
    if (q) next.set("q", q);
    if (category !== "all") next.set("category", category);
    if (condition !== "all") next.set("condition", condition);
    if (location !== "all") next.set("location", location);
    if (minPriceRaw) next.set("minPrice", minPriceRaw);
    if (maxPriceRaw) next.set("maxPrice", maxPriceRaw);
    if (sort !== "newest") next.set("sort", sort);
    next.set("page", String(nextPage));
    return `/browse?${next.toString()}`;
  }

  return (
    <>
      <Navbar />
      <main className="flex-1 bg-background">
        <PageHeader
          eyebrow="Marketplace"
          title="Browse Pre-Owned Listings"
          description="Explore admin-approved items from verified sellers across Bangladesh. Filter by category, price, condition, or city."
        />

        <section className="mx-auto w-full max-w-[1600px] px-5 py-8 sm:px-6 md:px-8 lg:px-12 lg:py-12 2xl:px-16">
          <div className="grid gap-8 lg:grid-cols-[300px_minmax(0,1fr)]">
            {/* Sticky Left Sidebar: Advanced Search & Filters */}
            <aside
              aria-label="Filters"
              className="lg:sticky lg:top-36 lg:self-start"
            >
              <BrowseFilters
                categories={categories}
                locations={locations}
                initialValues={{
                  q,
                  category,
                  condition,
                  location,
                  minPrice: minPriceRaw,
                  maxPrice: maxPriceRaw,
                  sort,
                }}
              />
            </aside>

            {/* Right Side: Toolbar (Sort + Grid/List) & 12-per-page Listings */}
            <div className="min-w-0">
              <BrowseResultsClient
                items={result.items}
                total={result.total}
                page={result.page}
                totalPages={result.totalPages}
                currentSort={sort}
                queryParams={{
                  q,
                  category,
                  condition,
                  location,
                  minPrice: minPriceRaw,
                  maxPrice: maxPriceRaw,
                }}
              />

              {result.totalPages > 1 ? (
                <nav
                  aria-label="Pagination"
                  className="mt-10 flex items-center justify-center gap-2"
                >
                  <Button
                    asChild
                    variant="outline"
                    disabled={result.page <= 1}
                    className="h-10 rounded-xl border-brand-border bg-white font-bold"
                  >
                    <Link
                      href={buildPageHref(Math.max(1, result.page - 1))}
                      aria-disabled={result.page <= 1}
                      className={
                        result.page <= 1 ? "pointer-events-none opacity-50" : ""
                      }
                    >
                      <ChevronLeft aria-hidden="true" className="size-4" />
                      Prev
                    </Link>
                  </Button>

                  {Array.from({ length: result.totalPages }, (_, i) => i + 1).map(
                    (p) => (
                      <Button
                        key={p}
                        asChild
                        variant={p === result.page ? "default" : "outline"}
                        className={
                          p === result.page
                            ? "h-10 w-10 rounded-xl bg-brand-brown-dark font-bold text-white hover:bg-[#5c2c06]"
                            : "h-10 w-10 rounded-xl border-brand-border bg-white font-bold"
                        }
                      >
                        <Link href={buildPageHref(p)}>{p}</Link>
                      </Button>
                    )
                  )}

                  <Button
                    asChild
                    variant="outline"
                    className="h-10 rounded-xl border-brand-border bg-white font-bold"
                  >
                    <Link
                      href={buildPageHref(
                        Math.min(result.totalPages, result.page + 1)
                      )}
                      aria-disabled={result.page >= result.totalPages}
                      className={
                        result.page >= result.totalPages
                          ? "pointer-events-none opacity-50"
                          : ""
                      }
                    >
                      Next
                      <ChevronRight aria-hidden="true" className="size-4" />
                    </Link>
                  </Button>
                </nav>
              ) : null}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
