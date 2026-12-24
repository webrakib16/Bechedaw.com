"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import PageHeader from "@/components/shared/PageHeader";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Spinner } from "@/components/ui/spinner";
import { ApiError } from "@/lib/api";
import { formatPrice } from "@/lib/format";
import { getSignInHref } from "@/lib/redirect";
import { fetchAuthenticatedListing } from "@/services/apiProvider";
import type { ListingWithDetails } from "@/types";
import CheckoutForm from "./CheckoutForm";

export default function CheckoutContent({ id }: { id: string }) {
  const router = useRouter();
  const [listing, setListing] = useState<ListingWithDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;

    fetchAuthenticatedListing(id)
      .then((data) => {
        if (!active) return;
        setListing(data);
      })
      .catch((cause) => {
        if (!active) return;
        if (cause instanceof ApiError && cause.status === 401) {
          router.replace(getSignInHref(`/checkout/${id}`));
          return;
        }
        setError(
          cause instanceof Error
            ? cause.message
            : "Could not load checkout details."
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
          <div className="mx-auto flex min-h-[55vh] w-full max-w-[1200px] flex-col items-center justify-center gap-3 px-5 text-center sm:px-6">
            <Spinner className="size-7 text-brand-brown-dark" />
            <p className="text-sm font-medium text-muted-foreground">
              Loading secure checkout...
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
              Could not load checkout
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">{error}</p>
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              <Button
                type="button"
                onClick={() => {
                  setLoading(true);
                  setError(null);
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
              This item is no longer available for checkout.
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

  return (
    <>
      <Navbar />
      <main className="flex-1 bg-background">
        <PageHeader
          eyebrow="Secure Checkout"
          title="Complete Your Order"
          description="Confirm your shipping details and pay securely with Stripe."
        />

        <section className="mx-auto w-full max-w-[1200px] px-5 py-10 sm:px-6 lg:py-14">
          <Link
            href={`/listings/${listing.id}`}
            className="mb-6 inline-flex items-center gap-1.5 text-sm font-bold text-brand-brown-dark hover:underline"
          >
            <ArrowLeft aria-hidden="true" className="size-4" />
            Back to listing
          </Link>

          <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-start">
            <CheckoutForm
              listingId={listing.id}
              listingTitle={listing.title}
              price={listing.price}
            />

            <aside className="rounded-2xl border border-brand-border/80 bg-white p-6">
              <h2 className="text-base font-extrabold text-foreground">
                Order Summary
              </h2>
              <div className="mt-4 flex gap-4">
                <div className="relative size-20 shrink-0 overflow-hidden rounded-xl bg-secondary">
                  <Image
                    src={listing.images[0]}
                    alt={listing.title}
                    fill
                    sizes="80px"
                    className="object-cover"
                  />
                </div>
                <div className="min-w-0">
                  <p className="line-clamp-2 text-sm font-bold text-foreground">
                    {listing.title}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Seller: {listing.seller.name}
                  </p>
                  <p className="mt-1 text-sm font-extrabold text-brand-brown-dark">
                    {formatPrice(listing.price)}
                  </p>
                </div>
              </div>

              <Separator className="my-5 bg-brand-border/70" />

              <dl className="grid gap-2.5 text-sm">
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Item price</dt>
                  <dd className="font-bold">{formatPrice(listing.price)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Platform fee</dt>
                  <dd className="font-bold text-emerald-700">Free</dd>
                </div>
                <Separator className="my-2 bg-brand-border/70" />
                <div className="flex justify-between text-base">
                  <dt className="font-extrabold text-foreground">Total</dt>
                  <dd className="font-extrabold text-brand-brown-dark">
                    {formatPrice(listing.price)}
                  </dd>
                </div>
              </dl>
            </aside>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
