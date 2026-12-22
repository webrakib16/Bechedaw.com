import type { Metadata } from "next";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import PageHeader from "@/components/shared/PageHeader";

export const metadata: Metadata = {
  title: "Terms of Service — Bechedaw.com",
  description: "Rules and guidelines for using the Bechedaw.com marketplace.",
};

const sections = [
  {
    title: "1. Accounts & Roles",
    text: "Buyers can browse and purchase items immediately after registering. Sellers must complete verification and wait for admin approval before creating listings.",
  },
  {
    title: "2. Listing Guidelines",
    text: "All listings must accurately describe the item's condition, price, and photos. Prohibited, counterfeit, or misleading items will be rejected or removed.",
  },
  {
    title: "3. Orders & Payments",
    text: "Payments are verified server-side through supported gateways (Stripe or SSLCommerz). Order amounts are always read from the backend database.",
  },
  {
    title: "4. Reviews & Conduct",
    text: "Only buyers with delivered orders can submit a review, limited to one review per order. Abusive or fraudulent reviews may be removed by admins.",
  },
];

export default function TermsPage() {
  return (
    <>
      <Navbar />
      <main className="flex-1 bg-background">
        <PageHeader
          eyebrow="Legal"
          title="Terms of Service"
          description="Simple, clear rules that keep Bechedaw.com safe for every buyer and seller."
        />
        <section className="mx-auto w-full max-w-4xl px-5 py-12 sm:px-6 lg:py-16">
          <div className="grid gap-5">
            {sections.map((section) => (
              <div
                key={section.title}
                className="rounded-2xl border border-brand-border/80 bg-white p-6"
              >
                <h2 className="text-lg font-extrabold text-foreground">
                  {section.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {section.text}
                </p>
              </div>
            ))}
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
