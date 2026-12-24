import type { Metadata } from "next";
import CheckoutView from "./_components/CheckoutView";

export const metadata: Metadata = {
  title: "Checkout — Bechedaw.com",
};

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function CheckoutPage({ params }: PageProps) {
  const { id } = await params;

  return <CheckoutView id={id} />;
}
