"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CalendarDays,
  ChevronRight,
  Eye,
  Heart,
  LockKeyhole,
  MapPin,
  ShoppingCart,
} from "lucide-react";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import { useAuth } from "@/components/providers/AuthProvider";
import { useCart } from "@/components/providers/CartProvider";
import { useWishlist } from "@/components/providers/WishlistProvider";
import BackButton from "@/components/shared/BackButton";
import ConditionBadge from "@/components/shared/ConditionBadge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Spinner } from "@/components/ui/spinner";
import { ApiError } from "@/lib/api";
import { formatDate, formatPrice } from "@/lib/format";
import { getSignInHref } from "@/lib/redirect";
import {
  fetchAuthenticatedListing,
  fetchListingInsights,
} from "@/services/apiProvider";
import type { ListingInsights, ListingWithDetails } from "@/types";
import BuyNowButton from "./BuyNowButton";
import ListingGallery from "./ListingGallery";
import ListingInquiries from "./ListingInquiries";
import ListingReviews from "./ListingReviews";
import ListingSpecsAndDelivery from "./ListingSpecsAndDelivery";
import PriceInsightCard from "./PriceInsightCard";
import RelatedListingsSection from "./RelatedListingsSection";
import ReportListingDialog from "./ReportListingDialog";
import SellerCard from "./SellerCard";

export default function ListingDetailsContent({ id }: { id: string }) {
  const router = useRouter();
  const { user } = useAuth();
  const { isFavorite, toggleFavorite } = useWishlist();
  const { isInCart, addToCart } = useCart();
  const [wishlistBusy, setWishlistBusy] = useState(false);
  const [cartBusy, setCartBusy] = useState(false);
  const [listing, setListing] = useState<ListingWithDetails | null>(null);
  const [insights, setInsights] = useState<ListingInsights | null>(null);
  const [insightsLoading, setInsightsLoading] = useState(true);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  async function handleWishlist() {
    if (!listing || wishlistBusy) return;
    setWishlistBusy(true);
    try {
      await toggleFavorite(listing);
    } finally {
      setWishlistBusy(false);
    }
  }

  async function handleAddToCart() {
    if (!listing || cartBusy) return;
    setCartBusy(true);
    try {
      await addToCart(listing);
    } finally {
      setCartBusy(false);
    }
  }

  async function refreshInsights() {
    if (!listing) return;
    const insightData = await fetchListingInsights(listing.id);
    if (insightData) setInsights(insightData);
  }

  useEffect(() => {
    let active = true;

    fetchAuthenticatedListing(id)
      .then((data) => {
        if (!active) return;
        setListing(data);
        if (data) {
          fetchListingInsights(data.id)
            .then((insightData) => {
              if (active && insightData) setInsights(insightData);
            })
            .finally(() => {
              if (active) setInsightsLoading(false);
            });
        } else {
          setInsightsLoading(false);
        }
      })
      .catch((cause) => {
        if (!active) return;
        if (cause instanceof ApiError && cause.status === 401) {
          router.replace(getSignInHref(`/listings/${id}`));
          return;
        }
        setInsightsLoading(false);
        setError(
          cause instanceof Error
            ? cause.message
            : "Could not load listing details."
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id, reloadKey, router]);

  if (loading) {
    return (
      <>
        <Navbar />
        <main className="flex-1 bg-background">
          <div className="mx-auto flex min-h-[55vh] w-full max-w-[1600px] flex-col items-center justify-center gap-3 px-5 text-center sm:px-6">
            <Spinner className="size-7 text-brand-brown-dark" />
            <p className="text-sm font-medium text-muted-foreground">
              Loading listing details...
            </p>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  if (error) {
    return (
      <>
        <Navbar />
        <main className="flex-1 bg-background">
          <div className="mx-auto flex min-h-[55vh] w-full max-w-xl flex-col items-center justify-center px-5 text-center sm:px-6">
            <h1 className="text-2xl font-extrabold tracking-[-0.03em] text-foreground">
              Could not load this listing
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">{error}</p>
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              <Button
                type="button"
                onClick={() => {
                  setLoading(true);
                  setError(null);
                  setInsights(null);
                  setInsightsLoading(true);
                  setReloadKey((key) => key + 1);
                }}
                className="h-11 rounded-xl bg-brand-brown-dark px-6 text-sm font-bold text-white hover:bg-[#5c2c06]"
              >
                Try Again
              </Button>
              <Button
                asChild
                variant="outline"
                className="h-11 rounded-xl border-brand-border bg-white px-6 text-sm font-bold"
              >
                <Link href="/browse">Back to Browse</Link>
              </Button>
            </div>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  if (!listing) {
    return (
      <>
        <Navbar />
        <main className="flex-1 bg-background">
          <div className="mx-auto flex min-h-[55vh] w-full max-w-xl flex-col items-center justify-center px-5 text-center sm:px-6">
            <h1 className="text-2xl font-extrabold tracking-[-0.03em] text-foreground">
              Listing Not Found
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              This listing may have been removed or is no longer available.
            </p>
            <Button
              asChild
              className="mt-5 h-11 rounded-xl bg-brand-brown-dark px-6 text-sm font-bold text-white hover:bg-[#5c2c06]"
            >
              <Link href="/browse">Browse Listings</Link>
            </Button>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  const hasDiscount =
    typeof listing.originalPrice === "number" &&
    Number.isFinite(listing.originalPrice) &&
    listing.originalPrice > listing.price;
  const discountPercent = hasDiscount
    ? Math.round(
        ((listing.originalPrice! - listing.price) / listing.originalPrice!) * 100
      )
    : 0;
  const isOwner = user?.id === listing.sellerId;
  const inCart = isInCart(listing.id);
  const favorite = isFavorite(listing.id);

  return (
    <>
      <Navbar />
      <main className="flex-1 overflow-x-hidden bg-background">
        <div className="mx-auto w-full max-w-[1600px] px-5 py-7 sm:px-6 md:px-8 lg:px-12 lg:py-10 2xl:px-16">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <BackButton fallbackHref="/browse" label="Back" />
            {!isOwner ? <ReportListingDialog listingId={listing.id} /> : null}
          </div>

          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground"
          >
            <Link
              href="/"
              className="transition-colors hover:text-brand-brown-dark"
            >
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
              href={`/browse?category=${encodeURIComponent(listing.category.slug)}`}
              className="transition-colors hover:text-brand-brown-dark"
            >
              {listing.category.name}
            </Link>
            <ChevronRight aria-hidden="true" className="size-3.5 shrink-0" />
            <span
              aria-current="page"
              className="max-w-[16rem] truncate text-foreground/80"
            >
              {listing.title}
            </span>
          </nav>

          {/* Main product details & gallery */}
          <div className="mt-6 grid min-w-0 gap-6 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:items-start lg:gap-10">
            <div className="min-w-0">
              <ListingGallery
                images={listing.images}
                videoUrl={listing.videoUrl}
                title={listing.title}
              />
            </div>

            <div className="grid min-w-0 content-start gap-5">
              <section
                aria-labelledby="listing-title"
                className="min-w-0 rounded-2xl border border-brand-border/80 bg-white p-5 sm:p-7"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <ConditionBadge condition={listing.condition} />
                  {listing.isNegotiable ? (
                    <span className="rounded-full border border-brand-orange/30 bg-[#fff7ed] px-2.5 py-1 text-[0.68rem] font-bold uppercase tracking-[0.06em] text-brand-brown-dark">
                      Negotiable
                    </span>
                  ) : null}
                  <Link
                    href={`/browse?category=${encodeURIComponent(listing.category.slug)}`}
                    className="rounded-full bg-secondary px-2.5 py-1 text-[0.68rem] font-bold uppercase tracking-[0.06em] text-brand-brown-dark transition-colors hover:bg-accent"
                  >
                    {listing.category.name}
                  </Link>
                </div>

                <h1
                  id="listing-title"
                  className="mt-4 break-words font-sans text-2xl font-extrabold leading-[1.15] tracking-[-0.035em] text-foreground sm:text-3xl"
                >
                  {listing.title}
                </h1>

                <div className="mt-3 flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <p className="text-3xl font-extrabold tracking-[-0.03em] text-brand-brown-dark">
                    {formatPrice(listing.price)}
                  </p>
                  {hasDiscount ? (
                    <>
                      <span className="text-base font-medium text-muted-foreground line-through">
                        {formatPrice(listing.originalPrice!)}
                      </span>
                      <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-700">
                        -{discountPercent}%
                      </span>
                    </>
                  ) : null}
                </div>

                <dl className="mt-5 grid gap-3 sm:grid-cols-2">
                  <div className="flex min-w-0 items-center gap-2.5 text-sm text-muted-foreground">
                    <MapPin
                      aria-hidden="true"
                      className="size-4 shrink-0 text-brand-orange"
                    />
                    <dt className="sr-only">Location</dt>
                    <dd className="truncate">{listing.location}</dd>
                  </div>
                  <div className="flex items-center gap-2.5 text-sm text-muted-foreground">
                    <Eye
                      aria-hidden="true"
                      className="size-4 shrink-0 text-brand-orange"
                    />
                    <dt className="sr-only">Views</dt>
                    <dd>
                      {listing.views} {listing.views === 1 ? "view" : "views"}
                    </dd>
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
                <p className="mt-3 whitespace-pre-line break-words text-[0.95rem] leading-relaxed text-foreground/80">
                  {listing.description}
                </p>

                {/* Purchase actions */}
                <div className="mt-6 grid gap-3">
                  <BuyNowButton id={listing.id} title={listing.title} />
                  <div className="grid gap-3 sm:grid-cols-2">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => void handleAddToCart()}
                      disabled={cartBusy}
                      className="h-11 rounded-xl border-brand-border bg-white text-sm font-bold text-brand-brown-dark hover:bg-secondary"
                    >
                      <ShoppingCart aria-hidden="true" className="size-4" />
                      {cartBusy
                        ? "Adding..."
                        : inCart
                          ? "Added to Cart"
                          : "Add to Cart"}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => void handleWishlist()}
                      disabled={wishlistBusy}
                      aria-pressed={favorite}
                      className="h-11 rounded-xl border-brand-border bg-white text-sm font-bold text-brand-brown-dark hover:bg-secondary"
                    >
                      <Heart
                        aria-hidden="true"
                        className={`size-4 ${
                          favorite
                            ? "fill-brand-orange text-brand-orange"
                            : ""
                        }`}
                      />
                      {wishlistBusy
                        ? "Saving..."
                        : favorite
                          ? "Saved to Wishlist"
                          : "Add to Wishlist"}
                    </Button>
                  </div>
                  <p className="mt-1 flex items-center justify-center gap-1.5 text-center text-xs text-muted-foreground">
                    <LockKeyhole
                      aria-hidden="true"
                      className="size-3.5 shrink-0"
                    />
                    Secure checkout with Stripe — payments are verified
                    server-side.
                  </p>
                </div>
              </section>

              <SellerCard seller={listing.seller} stats={listing.sellerStats} />
            </div>
          </div>

          <div className="mt-8 grid min-w-0 grid-cols-1 gap-5">
            <ListingSpecsAndDelivery listing={listing} />

            <PriceInsightCard
              currentPrice={listing.price}
              comparison={insights?.priceComparison}
              loading={insightsLoading}
            />

            <ListingReviews
              insights={insights}
              loading={insightsLoading}
              onReviewSubmitted={refreshInsights}
            />

            <ListingInquiries
              listingId={listing.id}
              sellerId={listing.sellerId}
            />
          </div>

          <RelatedListingsSection
            similarProducts={insights?.similarProducts ?? []}
            moreFromSeller={insights?.moreFromSeller ?? []}
            relatedCategories={insights?.relatedCategories ?? []}
            loading={insightsLoading}
          />
        </div>
      </main>
      <Footer />
    </>
  );
}
