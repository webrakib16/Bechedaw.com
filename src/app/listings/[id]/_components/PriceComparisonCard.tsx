import Link from "next/link";
import { Scale, TrendingDown } from "lucide-react";
import { formatPrice } from "@/lib/format";
import type { PriceComparison } from "@/types";

export default function PriceComparisonCard({
  currentPrice,
  originalPrice,
  comparison,
}: {
  currentPrice: number;
  originalPrice?: number;
  comparison?: PriceComparison;
}) {
  const hasVerifiedDiscount =
    typeof originalPrice === "number" && originalPrice > currentPrice;
  const discountPercent = hasVerifiedDiscount
    ? Math.round(((originalPrice - currentPrice) / originalPrice) * 100)
    : 0;

  if (!hasVerifiedDiscount && !comparison?.sufficientData) {
    return null;
  }

  return (
    <section className="rounded-2xl border border-brand-border/80 bg-white p-5 sm:p-6">
      <h2 className="inline-flex items-center gap-2 text-sm font-extrabold uppercase tracking-[0.1em] text-muted-foreground">
        <Scale className="size-4 text-brand-orange" />
        Price Comparison
      </h2>

      {hasVerifiedDiscount ? (
        <div className="mt-4 flex flex-wrap items-center gap-3 rounded-xl bg-emerald-50/80 px-4 py-3 text-sm">
          <TrendingDown className="size-4 text-emerald-700" />
          <span className="text-emerald-900">
            Seller listed original price:{" "}
            <strong className="line-through">{formatPrice(originalPrice)}</strong>
          </span>
          <span className="rounded-full bg-emerald-700 px-2.5 py-0.5 text-xs font-bold text-white">
            Save {discountPercent}%
          </span>
        </div>
      ) : null}

      {comparison?.sufficientData &&
      comparison.minPrice !== null &&
      comparison.maxPrice !== null &&
      comparison.averagePrice !== null ? (
        <div className="mt-4">
          <p className="text-xs font-medium text-muted-foreground">
            Based on {comparison.count} active comparable listings in this category:
          </p>
          <div className="mt-3 grid grid-cols-3 gap-2.5">
            <div className="rounded-xl border border-brand-border/70 bg-background/60 p-3 text-center">
              <p className="text-[0.68rem] font-bold uppercase text-muted-foreground">Lowest</p>
              <p className="mt-1 text-sm font-extrabold text-foreground">
                {formatPrice(comparison.minPrice)}
              </p>
            </div>
            <div className="rounded-xl border border-brand-orange/40 bg-[#fff7ed] p-3 text-center">
              <p className="text-[0.68rem] font-bold uppercase text-brand-brown-dark">
                Average
              </p>
              <p className="mt-1 text-sm font-extrabold text-brand-brown-dark">
                {formatPrice(comparison.averagePrice)}
              </p>
            </div>
            <div className="rounded-xl border border-brand-border/70 bg-background/60 p-3 text-center">
              <p className="text-[0.68rem] font-bold uppercase text-muted-foreground">Highest</p>
              <p className="mt-1 text-sm font-extrabold text-foreground">
                {formatPrice(comparison.maxPrice)}
              </p>
            </div>
          </div>

          {comparison.comparables.length > 0 ? (
            <ul className="mt-4 divide-y divide-brand-border/60">
              {comparison.comparables.map((item) => (
                <li key={item.id} className="flex items-center justify-between gap-3 py-2 text-sm">
                  <Link
                    href={`/listings/${item.id}`}
                    className="truncate font-medium text-foreground transition-colors hover:text-brand-brown-dark"
                  >
                    {item.title}
                  </Link>
                  <span className="shrink-0 font-bold text-brand-brown-dark">
                    {formatPrice(item.price)}
                  </span>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}
