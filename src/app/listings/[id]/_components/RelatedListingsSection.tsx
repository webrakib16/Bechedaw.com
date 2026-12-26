import Link from "next/link";
import ListingCard from "@/components/ListingCard";
import type { Category, ListingWithDetails } from "@/types";

function DiscoverySkeleton() {
  return (
    <div className="mt-12 grid gap-10" aria-busy="true" aria-live="polite">
      <section>
        <div className="h-7 w-44 animate-pulse rounded-lg bg-secondary" />
        <div className="mt-4 grid grid-cols-2 gap-3.5 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
          {[0, 1, 2, 3].map((key) => (
            <div
              key={key}
              className="h-72 animate-pulse rounded-2xl bg-secondary/70"
            />
          ))}
        </div>
      </section>
    </div>
  );
}

export default function RelatedListingsSection({
  similarProducts,
  moreFromSeller,
  relatedCategories,
  loading = false,
}: {
  similarProducts: ListingWithDetails[];
  moreFromSeller: ListingWithDetails[];
  relatedCategories: Category[];
  loading?: boolean;
}) {
  if (loading) return <DiscoverySkeleton />;

  const similar = similarProducts.slice(0, 4);
  const fromSeller = moreFromSeller.slice(0, 4);
  const categories = relatedCategories.slice(0, 8);

  if (
    similar.length === 0 &&
    fromSeller.length === 0 &&
    categories.length === 0
  ) {
    return null;
  }

  return (
    <div className="mt-12 grid gap-10">
      {similar.length > 0 ? (
        <section aria-labelledby="similar-products-heading">
          <h2
            id="similar-products-heading"
            className="text-xl font-extrabold tracking-[-0.03em] text-foreground sm:text-2xl"
          >
            Similar Products
          </h2>
          <div className="mt-4 grid grid-cols-2 gap-3.5 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
            {similar.map((item) => (
              <ListingCard key={item.id} listing={item} />
            ))}
          </div>
        </section>
      ) : null}

      {fromSeller.length > 0 ? (
        <section aria-labelledby="more-from-seller-heading">
          <h2
            id="more-from-seller-heading"
            className="text-xl font-extrabold tracking-[-0.03em] text-foreground sm:text-2xl"
          >
            More From This Seller
          </h2>
          <div className="mt-4 grid grid-cols-2 gap-3.5 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
            {fromSeller.map((item) => (
              <ListingCard key={item.id} listing={item} />
            ))}
          </div>
        </section>
      ) : null}

      {categories.length > 0 ? (
        <section aria-labelledby="related-categories-heading">
          <h2
            id="related-categories-heading"
            className="text-xl font-extrabold tracking-[-0.03em] text-foreground sm:text-2xl"
          >
            Related Categories
          </h2>
          <div className="mt-4 flex flex-wrap gap-2.5">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                href={`/browse?category=${encodeURIComponent(cat.slug)}`}
                className="rounded-full border border-brand-border bg-white px-4 py-2 text-sm font-bold text-brand-brown-dark transition-colors hover:border-brand-orange hover:bg-[#fff3e2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange"
              >
                {cat.name}
              </Link>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
