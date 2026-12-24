import { Suspense } from "react";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import BannerCarousel from "@/components/home/BannerCarousel";
import CompactListingsSkeleton from "@/components/home/CompactListingsSkeleton";
import FeaturedListings from "@/components/home/FeaturedListings";
import FeaturedListingsSkeleton from "@/components/home/FeaturedListingsSkeleton";
import Hero from "@/components/home/Hero";
import HowItWorks from "@/components/home/HowItWorks";
import PopularCategories from "@/components/home/PopularCategories";
import PopularCategoriesSkeleton from "@/components/home/PopularCategoriesSkeleton";
import RecommendedForYou from "@/components/home/RecommendedForYou";
import SellCta from "@/components/home/SellCta";
import Testimonials from "@/components/home/Testimonials";
import TestimonialsSkeleton from "@/components/home/TestimonialsSkeleton";
import TrendingNow from "@/components/home/TrendingNow";
import WhyChoose from "@/components/home/WhyChoose";

export default function Home() {
  return (
    <>
      <Navbar />
      <main className="flex-1">
        <Hero />

        <Suspense fallback={<PopularCategoriesSkeleton />}>
          <PopularCategories />
        </Suspense>

        <Suspense fallback={<CompactListingsSkeleton />}>
          <TrendingNow />
        </Suspense>

        <Suspense fallback={<FeaturedListingsSkeleton />}>
          <FeaturedListings />
        </Suspense>

        <BannerCarousel />

        <Suspense fallback={<CompactListingsSkeleton />}>
          <RecommendedForYou />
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
