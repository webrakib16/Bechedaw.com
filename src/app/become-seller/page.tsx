import type { Metadata } from "next";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import BecomeSellerForm from "@/components/shared/BecomeSellerForm";
import PageHeader from "@/components/shared/PageHeader";

export const metadata: Metadata = {
  title: "Become a Seller — Bechedaw.com",
  description: "Apply to become a verified seller on Bechedaw.com.",
};

export default function BecomeSellerPage() {
  return (
    <>
      <Navbar />
      <main className="flex-1 bg-background">
        <PageHeader
          eyebrow="Upgrade Account"
          title="Become a Verified Seller"
          description="Already have a buyer account? Submit your shop details below to start selling pre-owned items on Bechedaw.com."
        />
        <section className="mx-auto w-full max-w-3xl px-5 py-12 sm:px-6 lg:py-16">
          <BecomeSellerForm />
        </section>
      </main>
      <Footer />
    </>
  );
}
