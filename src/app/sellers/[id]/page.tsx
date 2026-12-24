import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  BadgeCheck,
  CalendarDays,
  Clock,
  MapPin,
  PackageCheck,
  ShoppingBag,
  Star,
} from "lucide-react";
import Footer from "@/components/Footer";
import ListingCard from "@/components/ListingCard";
import Navbar from "@/components/Navbar";
import BackButton from "@/components/shared/BackButton";
import { formatDate } from "@/lib/format";
import { fetchPublicSellerProfile, mapListing } from "@/services/apiProvider";

export default async function SellerProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const profile = await fetchPublicSellerProfile(id);

  if (!profile) {
    notFound();
  }

  const { seller, stats, listings, reviews } = profile;
  const mappedListings = listings.map((item) =>
    mapListing({
      ...item,
      sellerId: {
        _id: seller.id,
        name: seller.name,
        businessName: seller.businessName,
        profileImage: seller.profileImage,
        sellerStatus: seller.sellerStatus,
        isSellerApproved: seller.isVerified,
        createdAt: seller.memberSince,
      },
    })
  );

  return (
    <>
      <Navbar />
      <main className="flex-1 bg-background">
        <div className="mx-auto w-full max-w-[1600px] px-5 py-8 sm:px-6 md:px-8 lg:px-12 lg:py-12 2xl:px-16">
          <div className="mb-4">
            <BackButton fallbackHref="/browse" label="Back" />
          </div>

          <section className="rounded-2xl border border-brand-border/80 bg-white p-6 sm:p-8">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-4">
                {seller.profileImage ? (
                  <Image
                    src={seller.profileImage}
                    alt={seller.businessName}
                    width={80}
                    height={80}
                    className="size-20 shrink-0 rounded-full object-cover ring-2 ring-brand-border"
                  />
                ) : (
                  <span className="grid size-20 shrink-0 place-items-center rounded-full bg-secondary text-2xl font-extrabold text-brand-brown-dark ring-2 ring-brand-border">
                    {seller.name
                      .trim()
                      .split(/\s+/)
                      .slice(0, 2)
                      .map((p) => p[0]?.toUpperCase() ?? "")
                      .join("") || "S"}
                  </span>
                )}
                <div>
                  <h1 className="text-2xl font-extrabold tracking-[-0.03em] text-foreground">
                    {seller.businessName}
                  </h1>
                  <p className="text-sm text-muted-foreground">Run by {seller.name}</p>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    {stats.isVerified ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700">
                        <BadgeCheck className="size-3.5" />
                        Verified Seller
                      </span>
                    ) : (
                      <span className="rounded-full bg-secondary px-2.5 py-1 text-xs font-bold text-muted-foreground">
                        Unverified Seller
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                      <MapPin className="size-3.5 text-brand-orange" />
                      {seller.location}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                      <CalendarDays className="size-3.5 text-brand-orange" />
                      Member since {formatDate(seller.memberSince)}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {seller.businessDescription ? (
              <p className="mt-5 max-w-3xl text-sm leading-relaxed text-muted-foreground">
                {seller.businessDescription}
              </p>
            ) : null}

            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-xl border border-brand-border/70 bg-background/60 p-4">
                <p className="inline-flex items-center gap-1 text-xs font-bold text-muted-foreground">
                  <Star className="size-3.5 text-brand-orange" />
                  Rating
                </p>
                <p className="mt-1 text-lg font-extrabold text-foreground">
                  {stats.averageRating !== null
                    ? `${stats.averageRating} (${stats.reviewCount})`
                    : "No reviews"}
                </p>
              </div>
              <div className="rounded-xl border border-brand-border/70 bg-background/60 p-4">
                <p className="inline-flex items-center gap-1 text-xs font-bold text-muted-foreground">
                  <PackageCheck className="size-3.5 text-brand-orange" />
                  Completed Orders
                </p>
                <p className="mt-1 text-lg font-extrabold text-foreground">
                  {stats.completedOrders}
                </p>
              </div>
              <div className="rounded-xl border border-brand-border/70 bg-background/60 p-4">
                <p className="inline-flex items-center gap-1 text-xs font-bold text-muted-foreground">
                  <ShoppingBag className="size-3.5 text-brand-orange" />
                  Active Listings
                </p>
                <p className="mt-1 text-lg font-extrabold text-foreground">
                  {stats.activeListings}
                </p>
              </div>
              <div className="rounded-xl border border-brand-border/70 bg-background/60 p-4">
                <p className="inline-flex items-center gap-1 text-xs font-bold text-muted-foreground">
                  <Clock className="size-3.5 text-brand-orange" />
                  Response Rate
                </p>
                <p className="mt-1 text-lg font-extrabold text-foreground">
                  {stats.responseRate !== null ? `${stats.responseRate}%` : "N/A"}
                </p>
              </div>
            </div>
          </section>

          <section className="mt-10">
            <h2 className="text-xl font-extrabold tracking-[-0.03em] text-foreground sm:text-2xl">
              Active Listings ({mappedListings.length})
            </h2>
            {mappedListings.length === 0 ? (
              <p className="mt-4 rounded-2xl border border-brand-border/80 bg-white p-6 text-sm text-muted-foreground">
                This seller currently has no active listings.{" "}
                <Link href="/browse" className="font-bold text-brand-brown-dark underline">
                  Browse all listings
                </Link>
              </p>
            ) : (
              <div className="mt-4 grid grid-cols-2 gap-3.5 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
                {mappedListings.map((item) => (
                  <ListingCard key={item.id} listing={item} />
                ))}
              </div>
            )}
          </section>

          <section className="mt-10">
            <h2 className="text-xl font-extrabold tracking-[-0.03em] text-foreground sm:text-2xl">
              Recent Buyer Reviews ({reviews.length})
            </h2>
            {reviews.length === 0 ? (
              <p className="mt-4 rounded-2xl border border-brand-border/80 bg-white p-6 text-sm text-muted-foreground">
                No buyer reviews yet.
              </p>
            ) : (
              <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                {reviews.map((review, index) => (
                  <li
                    key={review._id ?? index}
                    className="rounded-2xl border border-brand-border/80 bg-white p-5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#fff7ed] px-2.5 py-0.5 text-xs font-bold text-brand-brown-dark">
                        <Star className="size-3 fill-brand-orange text-brand-orange" />
                        {review.rating} / 5
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {formatDate(review.createdAt)}
                      </span>
                    </div>
                    <p className="mt-3 text-sm leading-relaxed text-foreground/85">
                      {review.comment ?? review.content}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </main>
      <Footer />
    </>
  );
}
