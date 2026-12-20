import { Suspense } from "react";
import Hero from "@/components/Hero";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import FeaturedListings from "@/components/FeaturedListings";
import FeaturedListingsSkeleton from "@/components/FeaturedListingsSkeleton";
import HowItWorks from "@/components/HowItWorks";
import PopularCategories from "@/components/PopularCategories";
import PopularCategoriesSkeleton from "@/components/PopularCategoriesSkeleton";
import SellCta from "@/components/SellCta";
import Testimonials from "@/components/Testimonials";
import TestimonialsSkeleton from "@/components/TestimonialsSkeleton";
import WhyChoose from "@/components/WhyChoose";

export default function Home() {
  return (
    <>
      <Navbar />
      <main className="flex-1">
        <Hero />

        <Suspense fallback={<PopularCategoriesSkeleton />}>
          <PopularCategories />
        </Suspense>

        <Suspense fallback={<FeaturedListingsSkeleton />}>
          <FeaturedListings />
        </Suspense>

        <HowItWorks />
        <WhyChoose />

        <Suspense fallback={<TestimonialsSkeleton />}>
          <Testimonials />
        </Suspense>

        <SellCta />
      </main>
      <Footer />
    </>
  );
}
