import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import BrowseFilters from "@/app/browse/_components/BrowseFilters";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import PageHeader from "@/components/shared/PageHeader";
import { Card } from "@/components/ui/card";
import { getPopularCategories } from "@/services/categories.service";
import { getAllListings } from "@/services/listings.service";

export const metadata: Metadata = {
  title: "Categories — Bechedaw.com",
  description:
    "Browse all marketplace categories including electronics, fashion, furniture, sports, music, toys, beauty and more.",
};

export default async function CategoriesPage() {
  const [categories, listings] = await Promise.all([
    getPopularCategories(),
    getAllListings(),
  ]);

  const locations = Array.from(
    new Set(listings.map((item) => item.location))
  ).sort();

  return (
    <>
      <Navbar />
      <main className="flex-1 bg-background">
        <PageHeader
          eyebrow="Explore by department"
          title="All Marketplace Categories"
          description="Pick a category or use the sticky advanced filters on the left to jump straight into verified pre-owned listings near you."
        />

        <section className="mx-auto w-full max-w-[1600px] px-5 py-8 sm:px-6 md:px-8 lg:px-12 lg:py-12 2xl:px-16">
          <div className="grid gap-8 lg:grid-cols-[300px_minmax(0,1fr)]">
            {/* Sticky Left Sidebar: Same Advanced Search & Filters */}
            <aside
              aria-label="Filters"
              className="lg:sticky lg:top-36 lg:self-start"
            >
              <BrowseFilters
                categories={categories}
                locations={locations}
                targetPath="/browse"
              />
            </aside>

            {/* Right Side: Categories Grid */}
            <div className="grid grid-cols-2 gap-3 sm:gap-5 xl:grid-cols-3 lg:gap-6">
              {categories.map((category) => {
                const count = listings.filter(
                  (item) => item.categoryId === category.id
                ).length;

                return (
                  <Link
                    key={category.id}
                    href={`/browse?category=${category.slug}`}
                    className="group block h-full"
                  >
                    <Card className="h-full gap-0 overflow-hidden rounded-2xl border border-brand-border/80 bg-white py-0 ring-0 shadow-[0_12px_30px_-26px_rgba(111,53,7,0.38)] transition-all duration-300 hover:-translate-y-1 hover:border-brand-orange/50 hover:shadow-[0_22px_45px_-28px_rgba(111,53,7,0.45)]">
                      <div className="relative aspect-[16/10] overflow-hidden bg-secondary">
                        <Image
                          src={category.image}
                          alt={category.name}
                          fill
                          sizes="(min-width: 1280px) 24vw, (min-width: 640px) 44vw, 48vw"
                          className="object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      </div>
                      <div className="flex flex-1 flex-col p-4 sm:p-5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h2 className="text-base font-extrabold tracking-[-0.02em] text-foreground sm:text-lg">
                            {category.name}
                          </h2>
                          <span className="rounded-full bg-secondary px-2.5 py-0.5 text-[0.7rem] font-bold text-brand-brown-dark">
                            {count} {count === 1 ? "item" : "items"}
                          </span>
                        </div>
                        <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-muted-foreground sm:text-sm">
                          {category.description}
                        </p>
                        <span className="mt-auto inline-flex items-center gap-1.5 pt-4 text-xs font-bold text-brand-brown-dark transition-colors group-hover:text-brand-orange sm:text-sm">
                          Explore {category.name}
                          <ArrowRight
                            aria-hidden="true"
                            className="size-3.5 transition-transform group-hover:translate-x-1 sm:size-4"
                          />
                        </span>
                      </div>
                    </Card>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
