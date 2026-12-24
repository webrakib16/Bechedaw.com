import {
  CheckCircle2,
  ClipboardList,
  MapPin,
  RotateCcw,
  ShieldCheck,
  Truck,
} from "lucide-react";
import { conditionLabels } from "@/components/shared/ConditionBadge";
import { formatPrice } from "@/lib/format";
import type { ListingWithDetails } from "@/types";

const gradeLabels: Record<string, string> = {
  "like-new": "Like New",
  good: "Good",
  fair: "Fair",
};

export default function ListingSpecsAndDelivery({
  listing,
}: {
  listing: ListingWithDetails;
}) {
  const specEntries = Object.entries(listing.specifications ?? {}).filter(
    ([k, v]) => k.trim() && v.trim()
  );
  const delivery = listing.delivery;

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      {/* Specifications & Condition */}
      <section className="rounded-2xl border border-brand-border/80 bg-white p-5 sm:p-6">
        <h2 className="inline-flex items-center gap-2 text-sm font-extrabold uppercase tracking-[0.1em] text-muted-foreground">
          <ClipboardList className="size-4 text-brand-orange" />
          Specifications &amp; Condition
        </h2>

        <dl className="mt-4 divide-y divide-brand-border/60 text-sm">
          <div className="flex items-center justify-between gap-4 py-2.5">
            <dt className="text-muted-foreground">Category</dt>
            <dd className="font-semibold text-foreground">{listing.category.name}</dd>
          </div>
          <div className="flex items-center justify-between gap-4 py-2.5">
            <dt className="text-muted-foreground">Condition</dt>
            <dd className="font-semibold text-foreground">
              {conditionLabels[listing.condition]}
              {listing.conditionGrade ? ` (${gradeLabels[listing.conditionGrade] ?? listing.conditionGrade})` : ""}
            </dd>
          </div>
          {listing.isNegotiable !== undefined ? (
            <div className="flex items-center justify-between gap-4 py-2.5">
              <dt className="text-muted-foreground">Price Negotiability</dt>
              <dd className="font-semibold text-foreground">
                {listing.isNegotiable ? "Negotiable" : "Fixed Price"}
              </dd>
            </div>
          ) : null}
          {listing.warranty ? (
            <div className="flex items-center justify-between gap-4 py-2.5">
              <dt className="text-muted-foreground">Warranty</dt>
              <dd className="font-semibold text-foreground">{listing.warranty}</dd>
            </div>
          ) : null}
          {specEntries.map(([key, value]) => (
            <div key={key} className="flex items-center justify-between gap-4 py-2.5">
              <dt className="text-muted-foreground">{key}</dt>
              <dd className="text-right font-semibold text-foreground">{value}</dd>
            </div>
          ))}
        </dl>

        {specEntries.length === 0 ? (
          <p className="mt-3 rounded-xl bg-secondary/60 px-3.5 py-2.5 text-xs text-muted-foreground">
            Additional category-specific specifications were not provided by the seller.
          </p>
        ) : null}
      </section>

      {/* Delivery & Pickup Information */}
      <section className="rounded-2xl border border-brand-border/80 bg-white p-5 sm:p-6">
        <h2 className="inline-flex items-center gap-2 text-sm font-extrabold uppercase tracking-[0.1em] text-muted-foreground">
          <Truck className="size-4 text-brand-orange" />
          Delivery &amp; Pickup
        </h2>

        <ul className="mt-4 grid gap-3.5 text-sm">
          <li className="flex items-start gap-3">
            <MapPin className="mt-0.5 size-4 shrink-0 text-brand-orange" />
            <div>
              <p className="font-bold text-foreground">Item Location</p>
              <p className="text-muted-foreground">{listing.location}</p>
            </div>
          </li>

          <li className="flex items-start gap-3">
            <Truck className="mt-0.5 size-4 shrink-0 text-brand-orange" />
            <div>
              <p className="font-bold text-foreground">Delivery Availability</p>
              <p className="text-muted-foreground">
                {delivery?.available === false
                  ? "Local pickup only — delivery not offered."
                  : delivery?.estimatedDays
                    ? `Available (Estimated: ${delivery.estimatedDays})`
                    : "Coordinate delivery details during Stripe checkout."}
              </p>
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

          <li className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-brand-orange" />
            <div>
              <p className="font-bold text-foreground">Pickup Option</p>
              <p className="text-muted-foreground">
                {delivery?.pickupAvailable === false
                  ? "Seller does not offer in-person pickup."
                  : "In-person pickup can be arranged after order confirmation."}
              </p>
            </div>
          </li>

          <li className="flex items-start gap-3">
            <RotateCcw className="mt-0.5 size-4 shrink-0 text-brand-orange" />
            <div>
              <p className="font-bold text-foreground">Return &amp; Refund Policy</p>
              <p className="text-muted-foreground">
                {delivery?.returnPolicy ||
                  "Eligible for dispute review before marking an order as delivered."}
              </p>
            </div>
          </li>

          <li className="flex items-start gap-3">
            <ShieldCheck className="mt-0.5 size-4 shrink-0 text-emerald-600" />
            <div>
              <p className="font-bold text-foreground">Secure Checkout</p>
              <p className="text-muted-foreground">
                Online payments are processed securely through Stripe and verified server-side.
              </p>
            </div>
          </li>
        </ul>
      </section>
    </div>
  );
}
