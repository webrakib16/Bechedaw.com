import type { Metadata } from "next";
import { Mail, MapPin, Phone } from "lucide-react";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import PageHeader from "@/components/shared/PageHeader";
import ContactForm from "./_components/ContactForm";

export const metadata: Metadata = {
  title: "Contact Us — Bechedaw.com",
  description:
    "Get in touch with the Bechedaw.com support team for buyer, seller, or order inquiries.",
};

export default function ContactPage() {
  return (
    <>
      <Navbar />
      <main className="flex-1 bg-background">
        <PageHeader
          eyebrow="Support"
          title="Contact Bechedaw.com"
          description="Have a question about an order, seller verification, or listing? Send us a message and we will get back to you."
        />

        <section className="mx-auto w-full max-w-[1600px] px-5 py-12 sm:px-6 md:px-8 lg:px-12 lg:py-16 2xl:px-16">
          <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr]">
            <div className="grid content-start gap-4">
              <div className="rounded-2xl border border-brand-border/80 bg-white p-6">
                <span className="grid size-10 place-items-center rounded-xl bg-secondary text-brand-brown-dark">
                  <MapPin aria-hidden="true" className="size-5" />
                </span>
                <h2 className="mt-4 text-base font-extrabold text-foreground">
                  Office Address
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Banani, Dhaka 1213, Bangladesh
                </p>
              </div>
              <div className="rounded-2xl border border-brand-border/80 bg-white p-6">
                <span className="grid size-10 place-items-center rounded-xl bg-secondary text-brand-brown-dark">
                  <Mail aria-hidden="true" className="size-5" />
                </span>
                <h2 className="mt-4 text-base font-extrabold text-foreground">
                  Email Support
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  support@bechedaw.com
                </p>
              </div>
              <div className="rounded-2xl border border-brand-border/80 bg-white p-6">
                <span className="grid size-10 place-items-center rounded-xl bg-secondary text-brand-brown-dark">
                  <Phone aria-hidden="true" className="size-5" />
                </span>
                <h2 className="mt-4 text-base font-extrabold text-foreground">
                  Phone
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  +880 1700-000000 (9 AM – 8 PM)
                </p>
              </div>
            </div>

            <ContactForm />
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
