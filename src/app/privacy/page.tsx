import type { Metadata } from "next";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import PageHeader from "@/components/shared/PageHeader";

export const metadata: Metadata = {
  title: "Privacy Policy — Bechedaw.com",
  description: "How Bechedaw.com protects and handles your personal data.",
};

const sections = [
  {
    title: "1. Information We Collect",
    text: "We store basic account details (name, email, phone, address, profile image), listing data, order records, and seller verification documents.",
  },
  {
    title: "2. How We Use Your Data",
    text: "Your information is used to process orders, verify sellers, show relevant listings, and improve marketplace safety.",
  },
  {
    title: "3. Payment Security",
    text: "We never store raw card numbers on our servers. All online payments are handled securely by Stripe or SSLCommerz.",
  },
  {
    title: "4. AI Assistant Privacy",
    text: "The Bechedaw Shopping Assistant only receives public, safe-to-share listing data when helping you discover products.",
  },
];

export default function PrivacyPage() {
  return (
    <>
      <Navbar />
      <main className="flex-1 bg-background">
        <PageHeader
          eyebrow="Legal"
          title="Privacy Policy"
          description="Your privacy matters. Here is how we collect, protect, and use your information."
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
