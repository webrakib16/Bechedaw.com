import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import PageHeader from "@/components/shared/PageHeader";
import { Separator } from "@/components/ui/separator";
import { formatPrice } from "@/lib/format";
import { getListingById } from "@/services/listings.service";
import CheckoutForm from "./_components/CheckoutForm";

export const metadata: Metadata = {
  title: "Checkout — Bechedaw.com",
};

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function CheckoutPage({ params }: PageProps) {
  const { id } = await params;
  const listing = await getListingById(id);

  if (!listing) notFound();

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
