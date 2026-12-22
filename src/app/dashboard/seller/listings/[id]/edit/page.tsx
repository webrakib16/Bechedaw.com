import { notFound } from "next/navigation";
import {
  getMockAdminListings,
  getMockCategories,
} from "@/services/dashboard.service";
import ListingForm from "../../_components/ListingForm";

export default async function EditListingPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const listing = getMockAdminListings().find((item) => item.id === id);
  if (!listing) notFound();

  const categories = getMockCategories();

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="font-sans text-2xl font-extrabold tracking-[-0.03em] text-foreground">
          Edit Listing
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Update details for {listing.title}.
        </p>
      </div>
      <ListingForm categories={categories} initialListing={listing} />
    </div>
  );
}
