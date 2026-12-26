import {
  CheckCircle2,
  ClipboardList,
  MapPin,
  RotateCcw,
  ShieldCheck,
  Truck,
  XCircle,
} from "lucide-react";
import { conditionLabels } from "@/components/shared/ConditionBadge";
import { formatPrice } from "@/lib/format";
import type { ListingWithDetails } from "@/types";

const gradeLabels: Record<string, string> = {
  "like-new": "Like New",
  good: "Good",
  fair: "Fair",
};

function hasText(value?: string): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

export default function ListingSpecsAndDelivery({
  listing,
}: {
  listing: ListingWithDetails;
}) {
  const specEntries = Object.entries(listing.specifications ?? {}).filter(
    ([key, value]) =>
      typeof key === "string" &&
      key.trim().length > 0 &&
      typeof value === "string" &&
      value.trim().length > 0
  );
  const delivery = listing.delivery;

  const hasDeliveryFlag = delivery?.available !== undefined;
  const hasDeliveryDetails =
    hasDeliveryFlag ||
    hasText(delivery?.estimatedDays) ||
    delivery?.shippingCharge !== undefined;
  const hasPickupFlag = delivery?.pickupAvailable !== undefined;
  const hasReturnPolicy = hasText(delivery?.returnPolicy);
  const hasAnyDeliveryInfo =
    hasDeliveryDetails || hasPickupFlag || hasReturnPolicy;

  return (
    <div className="grid min-w-0 grid-cols-1 gap-5">
      {/* Specifications & Condition */}
      <section
        aria-labelledby="specs-heading"
        className="min-w-0 rounded-2xl border border-brand-border/80 bg-white p-5 sm:p-6"
      >
        <h2
          id="specs-heading"
          className="inline-flex items-center gap-2 text-sm font-extrabold uppercase tracking-[0.1em] text-muted-foreground"
        >
          <ClipboardList
            aria-hidden="true"
            className="size-4 text-brand-orange"
          />
          Specifications &amp; Condition
        </h2>

        <dl className="mt-4 divide-y divide-brand-border/60 text-sm">
          <div className="flex items-start justify-between gap-4 py-2.5">
            <dt className="shrink-0 text-muted-foreground">Category</dt>
            <dd className="break-words text-right font-semibold text-foreground">
              {listing.category.name}
            </dd>
          </div>
          <div className="flex items-start justify-between gap-4 py-2.5">
            <dt className="shrink-0 text-muted-foreground">Condition</dt>
            <dd className="min-w-0 break-words text-right font-semibold text-foreground">
              {conditionLabels[listing.condition]}
              {listing.conditionGrade &&
              gradeLabels[listing.conditionGrade] &&
              gradeLabels[listing.conditionGrade] !==
                conditionLabels[listing.condition]
                ? ` (${gradeLabels[listing.conditionGrade]})`
                : ""}
            </dd>
          </div>
          {listing.isNegotiable !== undefined ? (
            <div className="flex items-start justify-between gap-4 py-2.5">
              <dt className="shrink-0 text-muted-foreground">
                Price Negotiability
              </dt>
              <dd className="break-words text-right font-semibold text-foreground">
                {listing.isNegotiable ? "Negotiable" : "Fixed price"}
              </dd>
            </div>
          ) : null}
          {hasText(listing.warranty) ? (
            <div className="flex items-start justify-between gap-4 py-2.5">
              <dt className="shrink-0 text-muted-foreground">Warranty</dt>
              <dd className="break-words text-right font-semibold text-foreground">
                {listing.warranty}
              </dd>
            </div>
          ) : null}
          {specEntries.map(([key, value]) => (
            <div
              key={key}
              className="flex items-start justify-between gap-4 py-2.5"
            >
              <dt className="shrink-0 text-muted-foreground">{key}</dt>
              <dd className="break-words text-right font-semibold text-foreground">
                {value}
              </dd>
            </div>
          ))}
        </dl>

        {specEntries.length === 0 ? (
          <p className="mt-3 rounded-xl bg-secondary/60 px-3.5 py-2.5 text-xs text-muted-foreground">
            The seller has not provided any additional specifications.
          </p>
        ) : null}
      </section>

      {/* Delivery & Pickup Information */}
      <section
        aria-labelledby="delivery-heading"
        className="min-w-0 rounded-2xl border border-brand-border/80 bg-white p-5 sm:p-6"
      >
        <h2
          id="delivery-heading"
          className="inline-flex items-center gap-2 text-sm font-extrabold uppercase tracking-[0.1em] text-muted-foreground"
        >
          <Truck aria-hidden="true" className="size-4 text-brand-orange" />
          Delivery &amp; Pickup
        </h2>

        <ul className="mt-4 grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
          {hasText(listing.location) ? (
            <li className="flex items-start gap-3">
              <MapPin
                aria-hidden="true"
                className="mt-0.5 size-4 shrink-0 text-brand-orange"
              />
              <div className="min-w-0">
                <p className="font-bold text-foreground">Item Location</p>
                <p className="break-words text-muted-foreground">
                  {listing.location}
                </p>
              </div>
            </li>
          ) : null}

          {hasDeliveryDetails ? (
            <li className="flex items-start gap-3">
              {delivery?.available === false ? (
                <XCircle
                  aria-hidden="true"
                  className="mt-0.5 size-4 shrink-0 text-muted-foreground"
                />
              ) : (
                <Truck
                  aria-hidden="true"
                  className="mt-0.5 size-4 shrink-0 text-brand-orange"
                />
              )}
              <div className="min-w-0">
                <p className="font-bold text-foreground">Delivery</p>
                {hasDeliveryFlag ? (
                  <p className="text-muted-foreground">
                    {delivery?.available
                      ? "Delivery is available for this item."
                      : "Delivery is not offered by the seller."}
                  </p>
                ) : null}
                {hasText(delivery?.estimatedDays) ? (
                  <p className="mt-0.5 text-muted-foreground">
                    Estimated delivery: {delivery.estimatedDays}
                  </p>
                ) : null}
                {delivery?.shippingCharge !== undefined ? (
                  <p className="mt-0.5 text-xs font-semibold text-brand-brown-dark">
                    Shipping charge:{" "}
                    {delivery.shippingCharge === 0
                      ? "Free"
                      : formatPrice(delivery.shippingCharge)}
                  </p>
                ) : null}
              </div>
            </li>
          ) : null}

          {hasPickupFlag ? (
            <li className="flex items-start gap-3">
              {delivery?.pickupAvailable ? (
                <CheckCircle2
                  aria-hidden="true"
                  className="mt-0.5 size-4 shrink-0 text-emerald-600"
                />
              ) : (
                <XCircle
                  aria-hidden="true"
                  className="mt-0.5 size-4 shrink-0 text-muted-foreground"
                />
              )}
              <div className="min-w-0">
                <p className="font-bold text-foreground">Pickup</p>
                <p className="text-muted-foreground">
                  {delivery?.pickupAvailable
                    ? "In-person pickup is available from the seller's location."
                    : "In-person pickup is not available for this item."}
                </p>
              </div>
            </li>
          ) : null}

          {hasReturnPolicy ? (
            <li className="flex items-start gap-3">
              <RotateCcw
                aria-hidden="true"
                className="mt-0.5 size-4 shrink-0 text-brand-orange"
              />
              <div className="min-w-0">
                <p className="font-bold text-foreground">
                  Return &amp; Refund Policy
                </p>
                <p className="break-words text-muted-foreground">
                  {delivery?.returnPolicy}
                </p>
              </div>
            </li>
          ) : null}

          <li className="flex items-start gap-3">
            <ShieldCheck
              aria-hidden="true"
              className="mt-0.5 size-4 shrink-0 text-emerald-600"
            />
            <div className="min-w-0">
              <p className="font-bold text-foreground">Secure Checkout</p>
              <p className="text-muted-foreground">
                Online payments are processed through Stripe and verified
                server-side.
              </p>
            </div>
          </li>
        </ul>

        {!hasAnyDeliveryInfo ? (
          <p className="mt-4 rounded-xl bg-secondary/60 px-3.5 py-2.5 text-xs text-muted-foreground">
            The seller has not provided delivery or pickup details for this
            listing.
          </p>
        ) : null}
      </section>
    </div>
  );
}
