"use client";

import RequireAuth from "@/components/shared/RequireAuth";
import ListingDetailsContent from "./ListingDetailsContent";

export default function ListingDetailsView({ id }: { id: string }) {
  return (
    <RequireAuth returnTo={`/listings/${id}`}>
      <ListingDetailsContent key={id} id={id} />
    </RequireAuth>
  );
}
