import Link from "next/link";
import { Minus, Scale, TrendingDown, TrendingUp } from "lucide-react";
import { conditionLabels } from "@/components/shared/ConditionBadge";
import { formatPrice } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { PriceComparison } from "@/types";

function isValidPrice(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value) && value > 0;
}

export default function PriceInsightCard({
  currentPrice,
  comparison,
  loading = false,
}: {
  currentPrice: number;
  comparison?: PriceComparison;
  loading?: boolean;
}) {
  if (loading) {
    return (
      <section
        aria-busy="true"
        aria-label="Loading price insight"
        className="min-w-0 rounded-2xl border border-brand-border/80 bg-white p-5 sm:p-6"
      >
        <h2 className="inline-flex items-center gap-2 text-sm font-extrabold uppercase tracking-[0.1em] text-muted-foreground">
          <Scale aria-hidden="true" className="size-4 text-brand-orange" />
          Price Insight
        </h2>
        <div className="mt-4 grid gap-3">
          <div className="h-14 animate-pulse rounded-xl bg-secondary/70" />
          <div className="grid grid-cols-3 gap-2.5">
            <div className="h-20 animate-pulse rounded-xl bg-secondary/70" />
            <div className="h-20 animate-pulse rounded-xl bg-secondary/70" />
            <div className="h-20 animate-pulse rounded-xl bg-secondary/70" />
          </div>
        </div>
      </section>
    );
  }

  const hasValidData =
    comparison?.sufficientData === true &&
    comparison.count >= 2 &&
    isValidPrice(comparison.minPrice) &&
    isValidPrice(comparison.maxPrice) &&
    isValidPrice(comparison.averagePrice);

  // Price Insight is hidden entirely when there is not enough real comparable data.
  if (!hasValidData || !comparison) return null;

  const minPrice = comparison.minPrice!;
  const maxPrice = comparison.maxPrice!;
  const averagePrice = comparison.averagePrice!;

  const diffFromAverage = currentPrice - averagePrice;
  const diffPercent =
    averagePrice > 0
      ? Math.round((Math.abs(diffFromAverage) / averagePrice) * 100)
      : 0;
  const isBelowAverage = diffFromAverage < 0;
  const isInLine = diffPercent < 2;

  const range = maxPrice - minPrice;
  const markerPercent =
    range > 0
      ? Math.max(
          0,
          Math.min(100, ((currentPrice - minPrice) / range) * 100)
        )
      : 50;

  return (
    <section
      aria-labelledby="price-insight-heading"
      className="min-w-0 rounded-2xl border border-brand-border/80 bg-white p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2
          id="price-insight-heading"
          className="inline-flex items-center gap-2 text-sm font-extrabold uppercase tracking-[0.1em] text-muted-foreground"
        >
          <Scale aria-hidden="true" className="size-4 text-brand-orange" />
          Price Insight
        </h2>
        <span className="rounded-full bg-secondary px-2.5 py-1 text-[0.68rem] font-bold text-brand-brown-dark">
          Based on {comparison.count} comparable{" "}
          {comparison.count === 1 ? "listing" : "listings"}
        </span>
      </div>

      <p className="mt-2 text-sm text-muted-foreground">
        How this asking price compares with active similar listings in the same
        category.
      </p>

      <div
        className={cn(
          "mt-4 flex flex-wrap items-center gap-2.5 rounded-xl border px-4 py-3 text-sm",
          isInLine
            ? "border-brand-border/70 bg-background/60 text-foreground/80"
            : isBelowAverage
              ? "border-emerald-200 bg-emerald-50/80 text-emerald-900"
              : "border-amber-200 bg-amber-50/70 text-amber-900"
        )}
      >
        {isInLine ? (
          <Minus aria-hidden="true" className="size-4 shrink-0" />
        ) : isBelowAverage ? (
          <TrendingDown aria-hidden="true" className="size-4 shrink-0" />
        ) : (
          <TrendingUp aria-hidden="true" className="size-4 shrink-0" />
        )}
        <span>
          {isInLine
            ? "This price is in line with the average of comparable listings."
            : isBelowAverage
              ? `This price is ${diffPercent}% below the average comparable price.`
              : `This price is ${diffPercent}% above the average comparable price.`}
        </span>
      </div>

      <div className="mt-4 grid grid-cols-3 gap-2.5">
        <div className="rounded-xl border border-brand-border/70 bg-background/60 p-3 text-center">
          <p className="text-[0.68rem] font-bold uppercase tracking-[0.04em] text-muted-foreground">
            Lowest
          </p>
          <p className="mt-1 break-words text-sm font-extrabold text-foreground">
            {formatPrice(minPrice)}
          </p>
        </div>
        <div className="rounded-xl border border-brand-orange/40 bg-[#fff7ed] p-3 text-center">
          <p className="text-[0.68rem] font-bold uppercase tracking-[0.04em] text-brand-brown-dark">
            Average
          </p>
          <p className="mt-1 break-words text-sm font-extrabold text-brand-brown-dark">
            {formatPrice(averagePrice)}
          </p>
        </div>
        <div className="rounded-xl border border-brand-border/70 bg-background/60 p-3 text-center">
          <p className="text-[0.68rem] font-bold uppercase tracking-[0.04em] text-muted-foreground">
            Highest
          </p>
          <p className="mt-1 break-words text-sm font-extrabold text-foreground">
            {formatPrice(maxPrice)}
          </p>
        </div>
      </div>

      {range > 0 ? (
        <div className="mt-5">
          <div className="flex items-center justify-between gap-2 text-[0.7rem] font-semibold text-muted-foreground">
            <span>Lowest comparable</span>
            <span>Highest comparable</span>
          </div>
          <div className="relative mt-2 h-2 w-full rounded-full bg-secondary">
            <div className="absolute inset-y-0 left-0 right-0 rounded-full bg-brand-orange/20" />
            <span
              className="absolute top-1/2 size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-brand-brown-dark shadow"
              style={{ left: `${markerPercent}%` }}
              aria-hidden="true"
            />
          </div>
          <p className="mt-2 text-xs text-muted-foreground">
            This listing:{" "}
            <span className="font-bold text-foreground">
              {formatPrice(currentPrice)}
            </span>
          </p>
        </div>
      ) : null}

      {comparison.comparables.length > 0 ? (
        <div className="mt-5">
          <h3 className="text-xs font-extrabold uppercase tracking-[0.08em] text-muted-foreground">
            Comparable Listings
          </h3>
          <ul className="mt-2 divide-y divide-brand-border/60">
            {comparison.comparables.map((item) => (
              <li
                key={item.id}
                className="flex items-center justify-between gap-3 py-2.5 text-sm"
              >
                <div className="min-w-0">
                  <Link
                    href={`/listings/${item.id}`}
                    className="block truncate font-semibold text-foreground transition-colors hover:text-brand-brown-dark hover:underline"
                  >
                    {item.title}
                  </Link>
                  <p className="mt-0.5 truncate text-xs text-muted-foreground">
                    {conditionLabels[item.condition] ?? item.condition}
                    {item.location ? ` · ${item.location}` : ""}
                  </p>
                </div>
                <span className="shrink-0 text-sm font-extrabold text-brand-brown-dark">
                  {formatPrice(item.price)}
                </span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <p className="mt-4 text-xs text-muted-foreground">
        Comparables are active listings in the same category, excluding this
        listing and any listing without a valid price.
      </p>
    </section>
  );
}
