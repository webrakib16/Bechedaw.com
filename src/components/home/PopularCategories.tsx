import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ShieldCheck, Sparkles, Tag } from "lucide-react";
import { getPopularCategories } from "@/services/categories.service";

const promoCards = [
  {
    eyebrow: "Top Picks",
    title: "Best Local Deals",
    subtitle: "Hand-picked approved items",
    cta: "Shop Deals",
    href: "/browse?sort=popular",
    icon: Tag,
    className: "border-brand-border/80 bg-[#f9efe3] text-foreground",
    eyebrowClass: "text-brand-brown",
    subtitleClass: "text-muted-foreground",
    iconWrapClass: "bg-white text-brand-brown-dark shadow-sm",
  },
  {
    eyebrow: "New Arrivals",
    title: "Fresh Finds",
    subtitle: "Latest listings added today",
    cta: "Explore Now",
    href: "/browse?sort=newest",
    icon: Sparkles,
    className: "border-brand-border/80 bg-white text-foreground",
    eyebrowClass: "text-brand-brown",
    subtitleClass: "text-muted-foreground",
    iconWrapClass: "bg-brand-cream text-brand-orange",
  },
  {
    eyebrow: "Verified Community",
    title: "Sell Safely",
    subtitle: "Reach real buyers near you",
    cta: "Start Selling",
    href: "/sign-up?role=sell",
    icon: ShieldCheck,
    className: "border-[#221812] bg-[#221812] text-white",
    eyebrowClass: "text-brand-orange",
    subtitleClass: "text-white/70",
    iconWrapClass: "bg-brand-orange/20 text-brand-orange",
  },
] as const;

export default async function PopularCategories() {
  const categories = await getPopularCategories();

  return (
    <section className="bg-white pb-12 pt-20 sm:pb-16 sm:pt-24">
      <div className="mx-auto w-full max-w-[1600px] px-5 sm:px-6 md:px-8 lg:px-12 2xl:px-16">
        {/* Header Row: Shop by Category + View all categories */}
        <div className="flex items-center justify-between gap-4">
          <h2 className="font-sans text-xl font-extrabold tracking-[-0.025em] text-foreground sm:text-2xl">
            Shop by Category
          </h2>
          <Link
            href="/categories"
            className="inline-flex shrink-0 items-center gap-1.5 text-sm font-bold text-brand-brown-dark transition-colors hover:text-brand-orange"
          >
            View all categories
            <ArrowRight aria-hidden="true" className="size-4" strokeWidth={2.2} />
          </Link>
        </div>

        {/* Circular Category Strip */}
        {categories.length === 0 ? (
          <p className="mt-7 rounded-2xl border border-dashed border-brand-border bg-brand-cream/40 px-6 py-10 text-center text-sm text-muted-foreground">
            No categories available yet.
          </p>
        ) : (
          <div className="mt-7 grid grid-cols-3 gap-x-4 gap-y-6 sm:grid-cols-4 md:grid-cols-6">
            {categories.map((category) => (
              <Link
                key={category.id}
                href={`/browse?category=${category.slug}`}
                className="group flex flex-col items-center text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange rounded-2xl p-1"
              >
                <div className="relative size-20 overflow-hidden rounded-full border border-brand-border/80 bg-secondary/70 p-1 shadow-[0_6px_18px_-12px_rgba(111,53,7,0.35)] transition-all duration-300 group-hover:-translate-y-1 group-hover:border-brand-orange/60 sm:size-24">
                  <div className="relative size-full overflow-hidden rounded-full">
                    <Image
                      src={category.image}
                      alt={`${category.name} category`}
                      fill
                      sizes="96px"
                      className="object-cover transition-transform duration-500 group-hover:scale-110"
                    />
                  </div>
                </div>
                <span className="mt-3 text-xs font-bold text-foreground/90 transition-colors group-hover:text-brand-brown-dark sm:text-sm">
                  {category.name}
                </span>
              </Link>
            ))}
          </div>
        )}

        {/* 3 Promo Highlight Cards (matches 1st reference layout) */}
        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {promoCards.map((card) => {
            const Icon = card.icon;
            return (
              <Link
                key={card.title}
                href={card.href}
                className={`group flex items-center justify-between gap-4 rounded-2xl border p-6 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_18px_36px_-26px_rgba(111,53,7,0.45)] ${card.className}`}
              >
                <div className="min-w-0">
                  <p className={`text-xs font-bold ${card.eyebrowClass}`}>
                    {card.eyebrow}
                  </p>
                  <h3 className="mt-1 text-xl font-extrabold tracking-[-0.02em]">
                    {card.title}
                  </h3>
                  <p className={`mt-1 text-xs leading-relaxed ${card.subtitleClass}`}>
                    {card.subtitle}
                  </p>
                  <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold">
                    {card.cta}
                    <ArrowRight
                      aria-hidden="true"
                      className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
                    />
                  </span>
                </div>

                <span
                  className={`grid size-16 shrink-0 place-items-center rounded-2xl ${card.iconWrapClass}`}
                >
                  <Icon aria-hidden="true" className="size-8" strokeWidth={1.8} />
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
