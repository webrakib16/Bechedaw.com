import { getMockCategories } from "@/services/dashboard.service";
import ListingForm from "../_components/ListingForm";

export default function CreateListingPage() {
  const categories = getMockCategories();

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="font-sans text-2xl font-extrabold tracking-[-0.03em] text-foreground">
          Create New Listing
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          New listings are saved as pending until approved by an admin.
        </p>
      </div>
      <ListingForm categories={categories} />
    </div>
  );
}
