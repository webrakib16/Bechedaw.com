"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  LockKeyhole,
  ShoppingCart,
  Trash2,
} from "lucide-react";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import { useCart } from "@/components/providers/CartProvider";
import EmptyState from "@/components/shared/EmptyState";
import PageHeader from "@/components/shared/PageHeader";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Spinner } from "@/components/ui/spinner";
import { formatPrice } from "@/lib/format";

export default function CartContent() {
  const { items, count, subtotal, loading, removeFromCart, clearCart } =
    useCart();
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [clearing, setClearing] = useState(false);

  async function handleRemove(listingId: string) {
    if (pendingId) return;
    setPendingId(listingId);
    try {
      await removeFromCart(listingId);
    } finally {
      setPendingId(null);
    }
  }

  async function handleClear() {
    if (clearing) return;
    setClearing(true);
    try {
      await clearCart();
    } finally {
      setClearing(false);
    }
  }

  return (
    <>
      <Navbar />
      <main className="flex-1 bg-background">
        <PageHeader
          eyebrow="Ready to Buy"
          title="My Cart"
          description="Your added items stay synced to your account. Check out each pre-owned item securely with Stripe."
          backHref="/browse"
        >
          {count > 0 ? (
            <span className="inline-flex items-center gap-2 rounded-full border border-brand-border bg-white px-4 py-2 text-sm font-bold text-brand-brown-dark">
              <ShoppingCart aria-hidden="true" className="size-4" />
              {count} {count === 1 ? "item" : "items"}
            </span>
          ) : null}
        </PageHeader>

        <section className="mx-auto w-full max-w-[1600px] px-5 py-10 sm:px-6 md:px-8 lg:px-12 lg:py-14 2xl:px-16">
          {loading ? (
            <div className="flex min-h-[35vh] flex-col items-center justify-center gap-3 text-center">
              <Spinner className="size-7 text-brand-brown-dark" />
              <p className="text-sm font-medium text-muted-foreground">
                Loading your cart...
              </p>
            </div>
          ) : items.length === 0 ? (
            <EmptyState
              icon={ShoppingCart}
              title="Your cart is empty"
              description="Add any pre-owned listing to your cart from the browse page or listing details, then check out securely here."
              actionLabel="Browse Listings"
              actionHref="/browse"
            />
          ) : (
            <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start">
              <div className="grid gap-4">
                {items.map((entry) => {
                  const listing = entry.listing;
                  const busy = pendingId === listing.id;
                  return (
                    <article
                      key={entry.listingId}
                      className="rounded-2xl border border-brand-border/80 bg-white p-4 sm:p-5"
                    >
                      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                        <Link
                          href={`/listings/${listing.id}`}
                          className="relative block size-24 shrink-0 overflow-hidden rounded-xl bg-secondary sm:size-28"
                        >
                          <Image
                            src={listing.images[0]}
                            alt={listing.title}
                            fill
                            sizes="112px"
                            className="object-cover"
                          />
                        </Link>

                        <div className="min-w-0 flex-1">
                          <Link
                            href={`/listings/${listing.id}`}
                            className="line-clamp-2 text-base font-extrabold tracking-[-0.02em] text-foreground transition-colors hover:text-brand-brown-dark"
                          >
                            {listing.title}
                          </Link>
                          <p className="mt-1 text-xs font-medium text-muted-foreground">
                            {listing.category.name} · Seller: {listing.seller.name}
                          </p>
                          <p className="mt-2 text-lg font-extrabold tracking-[-0.02em] text-brand-brown-dark">
                            {formatPrice(listing.price)}
                          </p>
                          <p className="mt-1 text-xs text-muted-foreground">
                            Quantity: {entry.quantity}
                          </p>
                        </div>

                        <div className="flex shrink-0 flex-wrap items-center gap-2 sm:flex-col sm:items-stretch">
                          <Button
                            asChild
                            className="h-10 gap-2 rounded-xl bg-brand-brown-dark px-4 text-xs font-bold text-white hover:bg-[#5c2c06]"
                          >
                            <Link href={`/checkout/${listing.id}`}>
                              Proceed to Checkout
                              <ArrowRight aria-hidden="true" className="size-3.5" />
                            </Link>
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            onClick={() => void handleRemove(listing.id)}
                            disabled={busy || Boolean(pendingId)}
                            className="h-10 gap-2 rounded-xl border-red-200 bg-white px-4 text-xs font-bold text-red-600 hover:bg-red-50 hover:text-red-700"
                          >
                            <Trash2 aria-hidden="true" className="size-3.5" />
                            {busy ? "Removing..." : "Remove"}
                          </Button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>

              <aside className="rounded-2xl border border-brand-border/80 bg-white p-5 sm:p-6 lg:sticky lg:top-36">
                <h2 className="text-base font-extrabold text-foreground">
                  Cart Summary
                </h2>
                <dl className="mt-4 grid gap-2.5 text-sm">
                  <div className="flex justify-between">
                    <dt className="text-muted-foreground">Items</dt>
                    <dd className="font-bold">{count}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-muted-foreground">Subtotal</dt>
                    <dd className="font-extrabold text-brand-brown-dark">
                      {formatPrice(subtotal)}
                    </dd>
                  </div>
                </dl>

                <Separator className="my-4 bg-brand-border/70" />

                <p className="text-xs leading-relaxed text-muted-foreground">
                  Each pre-owned item is checked out individually with secure
                  Stripe payment. Select{" "}
                  <span className="font-bold text-foreground">
                    Proceed to Checkout
                  </span>{" "}
                  on an item to continue.
                </p>

                <p className="mt-4 flex items-center gap-1.5 text-xs text-muted-foreground">
                  <LockKeyhole aria-hidden="true" className="size-3.5" />
                  Prices are verified server-side before payment.
                </p>

                <Button
                  type="button"
                  variant="outline"
                  onClick={() => void handleClear()}
                  disabled={clearing}
                  className="mt-5 h-10 w-full gap-2 rounded-xl border-brand-border bg-white text-xs font-bold text-brand-brown-dark hover:bg-secondary"
                >
                  <Trash2 aria-hidden="true" className="size-3.5" />
                  {clearing ? "Clearing..." : "Clear Cart"}
                </Button>
              </aside>
            </div>
          )}
        </section>
      </main>
      <Footer />
    </>
  );
}
