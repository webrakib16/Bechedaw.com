import Link from "next/link";
import { ArrowRight, Headphones, RotateCcw, ShieldCheck, Truck } from "lucide-react";
import { searchListings } from "@/services/listings.service";
import CompactListingCard from "./CompactListingCard";

const serviceStrip = [
  {
    icon: Truck,
    title: "Fast Local Handover",
    subtitle: "Buy near your city",
  },
  {
    icon: RotateCcw,
    title: "Verified Sellers",
    subtitle: "Admin-reviewed accounts",
  },
  {
    icon: ShieldCheck,
    title: "Secure Payments",
    subtitle: "Stripe-protected checkout",
  },
  {
    icon: Headphones,
    title: "24/7 Support",
    subtitle: "We're here to help",
  },
] as const;

export default async function TrendingNow() {
  const { items } = await searchListings({ sort: "popular", limit: 5 });

  return (
    <section className="bg-white pb-10 pt-2 sm:pb-14">
      <div className="mx-auto w-full max-w-[1600px] px-5 sm:px-6 md:px-8 lg:px-12 2xl:px-16">
        <div className="flex items-center justify-between gap-4">
          <h2 className="font-sans text-xl font-extrabold tracking-[-0.025em] text-foreground sm:text-2xl">
            Trending Now
          </h2>
          <Link
            href="/browse?sort=popular"
            className="inline-flex shrink-0 items-center gap-1.5 text-sm font-bold text-brand-brown-dark transition-colors hover:text-brand-orange"
          >
            View all products
            <ArrowRight aria-hidden="true" className="size-4" strokeWidth={2.2} />
          </Link>
        </div>

        {items.length === 0 ? (
          <p className="mt-6 rounded-2xl border border-dashed border-brand-border bg-brand-cream/40 px-6 py-10 text-center text-sm text-muted-foreground">
            No trending listings yet.
          </p>
        ) : (
          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {items.map((listing) => (
              <CompactListingCard key={listing.id} listing={listing} />
            ))}
          </div>
        )}

        {/* Service / Trust Strip */}
        <div className="mt-10 rounded-2xl bg-secondary/55 px-4 py-5 sm:px-8">
          <div className="grid grid-cols-2 gap-y-5 lg:grid-cols-4">
            {serviceStrip.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="flex items-center justify-center gap-3 px-3"
                >
                  <Icon
                    aria-hidden="true"
                    className="size-6 shrink-0 text-brand-brown-dark"
                    strokeWidth={1.7}
                  />
                  <div className="leading-tight">
                    <p className="text-xs font-extrabold text-foreground sm:text-sm">
                      {item.title}
                    </p>
                    <p className="mt-0.5 text-[0.72rem] text-muted-foreground">
                      {item.subtitle}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
