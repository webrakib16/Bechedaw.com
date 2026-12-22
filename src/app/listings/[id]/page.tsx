import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  CalendarDays,
  ChevronRight,
  Eye,
  LockKeyhole,
  MapPin,
} from "lucide-react";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import BackButton from "@/components/shared/BackButton";
import ConditionBadge from "@/components/shared/ConditionBadge";
import { Separator } from "@/components/ui/separator";
import { formatDate, formatPrice } from "@/lib/format";
import { getListingById } from "@/services/listings.service";
import BuyNowButton from "./_components/BuyNowButton";
import ListingGallery from "./_components/ListingGallery";
import SellerCard from "./_components/SellerCard";

type PageProps = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { id } = await params;
  const listing = await getListingById(id);

  if (!listing) {
    return { title: "Listing Not Found — Bechedaw.com" };
  }

  return {
    title: `${listing.title} — Bechedaw.com`,
    description: listing.description,
  };
}

export default async function ListingDetailsPage({ params }: PageProps) {
  const { id } = await params;
  const listing = await getListingById(id);

  if (!listing) notFound();

  return (
    <>
      <Navbar />
      <main className="flex-1 bg-background">
        <div className="mx-auto w-full max-w-[1600px] px-5 py-8 sm:px-6 md:px-8 lg:px-12 lg:py-12 2xl:px-16">
          <div className="mb-4">
            <BackButton fallbackHref="/browse" label="Back" />
          </div>
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground"
          >
            <Link href="/" className="transition-colors hover:text-brand-brown-dark">
              Home
            </Link>
            <ChevronRight aria-hidden="true" className="size-3.5 shrink-0" />
            <Link
              href="/browse"
              className="transition-colors hover:text-brand-brown-dark"
            >
              Browse Listings
            </Link>
            <ChevronRight aria-hidden="true" className="size-3.5 shrink-0" />
            <Link
              href={`/browse?category=${listing.category.slug}`}
              className="transition-colors hover:text-brand-brown-dark"
            >
              {listing.category.name}
            </Link>
            <ChevronRight aria-hidden="true" className="size-3.5 shrink-0" />
            <span className="max-w-[16rem] truncate text-foreground/80">
              {listing.title}
            </span>
          </nav>

          <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:items-start lg:gap-10">
            <ListingGallery images={listing.images} title={listing.title} />

            <div className="grid gap-5">
              <section className="rounded-2xl border border-brand-border/80 bg-white p-5 sm:p-7">
                <div className="flex flex-wrap items-center gap-2">
                  <ConditionBadge condition={listing.condition} />
                  <Link
                    href={`/browse?category=${listing.category.slug}`}
                    className="rounded-full bg-secondary px-2.5 py-1 text-[0.68rem] font-bold uppercase tracking-[0.06em] text-brand-brown-dark transition-colors hover:bg-accent"
                  >
                    {listing.category.name}
                  </Link>
                  {listing.isSample ? (
                    <span className="rounded-full border border-brand-border px-2.5 py-1 text-[0.62rem] font-bold uppercase tracking-[0.08em] text-muted-foreground">
                      Sample listing
                    </span>
                  ) : null}
                </div>

                <h1 className="mt-4 font-sans text-2xl font-extrabold leading-[1.15] tracking-[-0.035em] text-foreground sm:text-3xl">
                  {listing.title}
                </h1>

                <p className="mt-3 text-3xl font-extrabold tracking-[-0.03em] text-brand-brown-dark">
                  {formatPrice(listing.price)}
                </p>

                <dl className="mt-5 grid gap-3 sm:grid-cols-2">
                  <div className="flex items-center gap-2.5 text-sm text-muted-foreground">
                    <MapPin
                      aria-hidden="true"
                      className="size-4 shrink-0 text-brand-orange"
                    />
                    <dt className="sr-only">Location</dt>
                    <dd>{listing.location}</dd>
                  </div>
                  <div className="flex items-center gap-2.5 text-sm text-muted-foreground">
                    <Eye
                      aria-hidden="true"
                      className="size-4 shrink-0 text-brand-orange"
                    />
                    <dt className="sr-only">Views</dt>
                    <dd>{listing.views} views</dd>
                  </div>
                  <div className="flex items-center gap-2.5 text-sm text-muted-foreground sm:col-span-2">
                    <CalendarDays
                      aria-hidden="true"
                      className="size-4 shrink-0 text-brand-orange"
                    />
                    <dt className="sr-only">Posted on</dt>
                    <dd>Posted on {formatDate(listing.createdAt)}</dd>
                  </div>
                </dl>

                <Separator className="my-5 bg-brand-border/70" />

                <h2 className="text-sm font-extrabold uppercase tracking-[0.1em] text-muted-foreground">
                  Description
                </h2>
                <p className="mt-3 whitespace-pre-line text-[0.95rem] leading-relaxed text-foreground/80">
                  {listing.description}
                </p>

                <div className="mt-6">
                  <BuyNowButton id={listing.id} title={listing.title} />
                  <p className="mt-3 flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
                    <LockKeyhole aria-hidden="true" className="size-3.5" />
                    Secure checkout — payments will be enabled in Phase 2.
                  </p>
                </div>
              </section>

              <SellerCard seller={listing.seller} />
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
