import type { Metadata } from "next";
import ListingDetailsView from "./_components/ListingDetailsView";

export const metadata: Metadata = {
  title: "Listing Details — Bechedaw.com",
  description:
    "Log in to view pre-owned listing details and buy securely on Bechedaw.com.",
};

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function ListingDetailsPage({ params }: PageProps) {
  const { id } = await params;

  return <ListingDetailsView id={id} />;
}
