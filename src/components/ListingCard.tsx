import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Eye, MapPin } from "lucide-react";
import ConditionBadge from "@/components/shared/ConditionBadge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { formatPrice } from "@/lib/format";
import type { ListingWithDetails } from "@/types";

export default function ListingCard({
  listing,
}: {
  listing: ListingWithDetails;
}) {
  return (
    <Card className="group h-full gap-0 overflow-hidden rounded-2xl border border-brand-border/80 bg-white py-0 ring-0 shadow-[0_18px_40px_-32px_rgba(111,53,7,0.45)] transition-all duration-300 hover:-translate-y-1 hover:border-brand-orange/40 hover:shadow-[0_26px_50px_-28px_rgba(111,53,7,0.5)]">
      <div className="relative aspect-[4/3] overflow-hidden bg-secondary">
        <Image
          src={listing.images[0]}
          alt={listing.title}
          fill
          sizes="(min-width: 1024px) 32vw, (min-width: 640px) 45vw, 92vw"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <ConditionBadge
          condition={listing.condition}
          className="absolute left-3 top-3 border-white/60 bg-white/95 shadow-sm backdrop-blur-sm"
        />
        <span className="absolute right-3 top-3 rounded-full bg-[#241b16]/75 px-2.5 py-1 text-[0.64rem] font-bold uppercase tracking-[0.08em] text-white backdrop-blur-sm">
          Sample
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <span className="w-fit rounded-full bg-secondary px-2.5 py-1 text-[0.68rem] font-bold uppercase tracking-[0.06em] text-brand-brown-dark">
          {listing.category.name}
        </span>

        <h3 className="mt-3 line-clamp-2 text-lg font-extrabold leading-snug tracking-[-0.02em] text-foreground">
          {listing.title}
        </h3>

        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
          {listing.description}
        </p>

        <div className="mt-auto pt-5">
          <div className="flex items-end justify-between gap-3">
            <p className="text-xl font-extrabold tracking-[-0.02em] text-brand-brown-dark">
              {formatPrice(listing.price)}
            </p>
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
              <Eye aria-hidden="true" className="size-3.5 text-brand-orange" />
              {listing.views} views
            </span>
          </div>

          <p className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
            <MapPin aria-hidden="true" className="size-3.5 text-brand-orange" />
            {listing.seller.location}
          </p>

          <Button
            asChild
            className="mt-4 h-11 w-full gap-2 rounded-xl bg-brand-brown-dark text-sm font-bold text-white hover:bg-[#5c2c06] focus-visible:border-brand-orange focus-visible:ring-brand-orange/30"
          >
            <Link href={`/listings/${listing.id}`}>
              View Details
              <ArrowRight
                aria-hidden="true"
                className="size-4 transition-transform group-hover:translate-x-0.5"
                strokeWidth={2.5}
              />
            </Link>
          </Button>
        </div>
      </div>
    </Card>
  );
}
