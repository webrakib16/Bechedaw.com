import Image from "next/image";
import { BadgeCheck, CalendarDays, MapPin, Store } from "lucide-react";
import { formatDate } from "@/lib/format";
import type { Seller } from "@/types";

export default function SellerCard({ seller }: { seller: Seller }) {
  return (
    <section
      aria-labelledby="seller-info-heading"
      className="rounded-2xl border border-brand-border/80 bg-white p-5 sm:p-6"
    >
      <div className="flex items-center justify-between gap-3">
        <h2
          id="seller-info-heading"
          className="inline-flex items-center gap-2 text-sm font-extrabold uppercase tracking-[0.1em] text-muted-foreground"
        >
          <Store aria-hidden="true" className="size-4 text-brand-orange" />
          Seller Information
        </h2>
      </div>

      <div className="mt-5 flex items-center gap-4">
        {seller.profileImage ? (
          <Image
            src={seller.profileImage}
            alt={seller.businessName}
            width={60}
            height={60}
            className="size-[3.75rem] shrink-0 rounded-full object-cover ring-2 ring-brand-border"
          />
        ) : (
          <span
            aria-hidden="true"
            className="grid size-[3.75rem] shrink-0 place-items-center rounded-full bg-secondary text-base font-extrabold text-brand-brown-dark ring-2 ring-brand-border"
          >
            {seller.name
              .trim()
              .split(/\s+/)
              .slice(0, 2)
              .map((part) => part[0]?.toUpperCase() ?? "")
              .join("") || "S"}
          </span>
        )}
        <div className="min-w-0">
          <p className="truncate text-base font-extrabold tracking-[-0.02em] text-foreground">
            {seller.businessName}
          </p>
          <p className="mt-0.5 truncate text-sm text-muted-foreground">
            Run by {seller.name}
          </p>
          <span className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[0.68rem] font-bold text-emerald-700">
            <BadgeCheck aria-hidden="true" className="size-3.5" />
            Verified Seller
          </span>
        </div>
      </div>

      <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
        {seller.businessDescription}
      </p>

      <ul className="mt-5 grid gap-2.5 border-t border-brand-border/70 pt-4 text-sm text-foreground/75">
        <li className="flex items-center gap-2.5">
          <MapPin
            aria-hidden="true"
            className="size-4 shrink-0 text-brand-orange"
          />
          {seller.location}
        </li>
        <li className="flex items-center gap-2.5">
          <CalendarDays
            aria-hidden="true"
            className="size-4 shrink-0 text-brand-orange"
          />
          Member since {formatDate(seller.memberSince)}
        </li>
      </ul>
    </section>
  );
}
