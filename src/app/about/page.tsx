import type { Metadata } from "next";
import Link from "next/link";
import { ShieldCheck, Sparkles, Star, Users } from "lucide-react";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import PageHeader from "@/components/shared/PageHeader";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "About Us — Bechedaw.com",
  description:
    "Learn why Bechedaw.com is building a safer, verified community buy-and-sell marketplace.",
};

const values = [
  {
    icon: ShieldCheck,
    title: "Verified Sellers",
    description:
      "Every seller application is reviewed by our admin team before they can publish listings.",
  },
  {
    icon: Users,
    title: "Moderated Community",
    description:
      "Listings go through moderation so buyers only see real, clearly described pre-owned items.",
  },
  {
    icon: Star,
    title: "Honest Reviews",
    description:
      "Only buyers with completed orders can leave ratings, helping everyone spot trustworthy sellers.",
  },
  {
    icon: Sparkles,
    title: "Smart Discovery",
    description:
      "Structured filters and our upcoming Bechedaw AI Assistant make finding the right deal fast.",
  },
];

export default function AboutPage() {
  return (
    <>
      <Navbar />
      <main className="flex-1 bg-background">
        <PageHeader
          eyebrow="Our Story"
          title="Making Second-Hand Buying & Selling Trustworthy"
          description="Bechedaw.com was built to replace chaotic social media buy-and-sell groups with one organized, verified marketplace."
        />

        <section className="mx-auto w-full max-w-[1600px] px-5 py-12 sm:px-6 md:px-8 lg:px-12 lg:py-16 2xl:px-16">
          <div className="grid gap-10 lg:grid-cols-2 lg:items-center">
            <div className="space-y-4 text-base leading-relaxed text-foreground/80">
              <h2 className="font-sans text-2xl font-extrabold tracking-[-0.03em] text-foreground sm:text-3xl">
                Why we built Bechedaw.com
              </h2>
              <p>
                Buying pre-owned products on informal chat platforms often means
                unverified sellers, unclear conditions, no price search, and
                risky cash-only handovers.
              </p>
              <p>
                We bring sellers, buyers, and admins onto one transparent
                platform: sellers verify their identity, listings are approved
                before going live, payments are tracked safely, and completed
                orders unlock real community reviews.
              </p>
              <div className="flex flex-wrap gap-3 pt-3">
                <Button
                  asChild
                  className="h-11 rounded-xl bg-brand-brown-dark px-6 text-sm font-bold text-white hover:bg-[#5c2c06]"
                >
                  <Link href="/browse">Explore Listings</Link>
                </Button>
                <Button
                  asChild
                  variant="outline"
                  className="h-11 rounded-xl border-brand-border bg-white px-6 text-sm font-bold text-brand-brown-dark hover:bg-secondary"
                >
                  <Link href="/become-seller">Become a Seller</Link>
                </Button>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {values.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="rounded-2xl border border-brand-border/80 bg-white p-6"
                  >
                    <span className="grid size-11 place-items-center rounded-xl bg-secondary text-brand-brown-dark">
                      <Icon aria-hidden="true" className="size-5" />
                    </span>
                    <h3 className="mt-4 text-base font-extrabold text-foreground">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                      {item.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
