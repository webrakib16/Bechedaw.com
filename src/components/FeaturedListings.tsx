import Link from "next/link";
import { ArrowRight, PackageSearch } from "lucide-react";
import Reveal from "@/components/shared/Reveal";
import { Button } from "@/components/ui/button";
import { getFeaturedListings } from "@/services/listings.service";
import ListingCard from "./ListingCard";
import SectionHeading from "./SectionHeading";

export default async function FeaturedListings() {
  const listings = await getFeaturedListings();

  return (
    <section className="border-y border-brand-border/60 bg-white py-16 sm:py-20 lg:py-24">
      <div className="mx-auto w-full max-w-[1600px] px-5 sm:px-6 md:px-8 lg:px-12 2xl:px-16">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <Reveal>
            <SectionHeading
              eyebrow="Fresh from the community"
              title="Featured Listings"
              description="Hand-picked, admin-approved items from verified sellers across Bangladesh."
            />
          </Reveal>
          <Reveal delay={0.1}>
            <Button
              asChild
              variant="outline"
              className="h-11 rounded-xl border-brand-border bg-white px-5 text-sm font-bold text-brand-brown-dark hover:bg-secondary"
            >
              <Link href="/browse">
                Browse all listings
                <ArrowRight
                  aria-hidden="true"
                  className="size-4"
                  strokeWidth={2.5}
                />
              </Link>
            </Button>
          </Reveal>
        </div>

        {listings.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-dashed border-brand-border bg-[#fdfaf5] px-6 py-16 text-center">
            <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-secondary text-brand-brown-dark">
              <PackageSearch
                aria-hidden="true"
                className="size-7"
                strokeWidth={1.8}
              />
            </span>
            <h3 className="mt-5 text-xl font-extrabold tracking-[-0.02em] text-foreground">
              No featured listings yet
            </h3>
            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
              New approved listings will appear here as sellers add them. Check
              back soon or explore everything currently on the marketplace.
            </p>
            <Button
              asChild
              className="mt-6 h-11 rounded-xl bg-brand-brown-dark px-5 text-sm font-bold text-white hover:bg-[#5c2c06]"
            >
              <Link href="/browse">Browse Listings</Link>
            </Button>
          </div>
        ) : (
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
            {listings.map((listing, index) => (
              <Reveal
                key={listing.id}
                delay={(index % 3) * 0.06}
                className="h-full"
              >
                <ListingCard listing={listing} />
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
