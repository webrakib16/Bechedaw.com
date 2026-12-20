import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Search, ShieldCheck, Sparkles, CheckCircle2 } from "lucide-react";

export default function Hero() {
  return (
    <section className="relative overflow-hidden bg-brand-cream pt-6 pb-14 sm:pt-10 sm:pb-16 md:py-20 lg:py-24">
      {/* Background Decorative Ambient Elements */}
      <div
        aria-hidden="true"
        className="hero-grid-paper pointer-events-none absolute inset-0 opacity-40"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 right-0 size-[500px] rounded-full bg-brand-orange/10 blur-[120px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-20 left-10 size-[380px] rounded-full bg-brand-brown/10 blur-[100px]"
      />

      <div className="relative z-10 mx-auto max-w-[1600px] px-5 sm:px-6 md:px-8 lg:px-12 2xl:px-16">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-8 xl:gap-12">

          {/* Left Text Content */}
          <div className="flex flex-col items-start lg:col-span-7 xl:col-span-6">

            {/* Top Eyebrow Badge */}
            <div className="inline-flex items-center gap-2 rounded-full border border-brand-brown/15 bg-white/80 px-4 py-1.5 text-xs font-semibold tracking-wide text-brand-brown shadow-sm backdrop-blur-md sm:text-sm">
              <span className="flex size-2 rounded-full bg-brand-orange animate-pulse" />
              <Sparkles className="size-3.5 text-brand-orange" />
              <span>The Smart Way to Buy &amp; Sell Locally</span>
            </div>

            {/* Main Headline */}
            <h1 className="mt-5 text-balance font-sans text-4xl font-black tracking-tight text-[#221a15] sm:text-5xl md:text-6xl lg:text-5xl xl:text-6xl 2xl:text-[4rem] leading-[1.08]">
              Buy &amp; Sell <br />
              <span className="relative inline-block text-brand-brown">
                Pre-Owned Goods
                <svg
                  className="absolute -bottom-2 left-0 w-full h-3 text-brand-orange/40 -z-10"
                  viewBox="0 0 300 12"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M3 9C50 3.5 150 2.5 297 9"
                    stroke="currentColor"
                    strokeWidth="5"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
              <span className="text-[#221a15]"> Safely &amp; Easily</span>
            </h1>

            {/* Subheading */}
            <p className="mt-6 max-w-[34rem] text-base leading-relaxed text-muted-foreground sm:text-lg md:text-xl">
              A community marketplace to buy and sell pre-owned items safely and easily. Connect with trusted buyers and sellers in your community.
            </p>

            {/* CTA Buttons */}
            <div className="mt-8 flex w-full flex-col gap-3.5 sm:w-auto sm:flex-row sm:items-center">
              <Link
                href="/sign-up?role=sell"
                className="group relative inline-flex h-13 sm:h-14 items-center justify-center gap-2.5 rounded-xl bg-brand-brown-dark px-7 text-base font-bold text-white shadow-[0_14px_28px_-12px_rgba(111,53,7,0.4)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#592a05] hover:shadow-[0_20px_35px_-12px_rgba(111,53,7,0.5)] active:translate-y-0"
              >
                <span>Start Selling</span>
                <ArrowRight
                  aria-hidden="true"
                  className="size-5 transition-transform duration-300 group-hover:translate-x-1"
                  strokeWidth={2.5}
                />
              </Link>

              <Link
                href="/browse"
                className="group inline-flex h-13 sm:h-14 items-center justify-center gap-2.5 rounded-xl border border-brand-border/80 bg-white/90 px-7 text-base font-bold text-brand-brown-dark shadow-sm backdrop-blur-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-brand-brown/40 hover:bg-white hover:shadow-md active:translate-y-0"
              >
                <Search aria-hidden="true" className="size-5 text-brand-brown transition-transform group-hover:scale-110" strokeWidth={2} />
                <span>Explore Listings</span>
              </Link>
            </div>

            {/* Feature Highlights / Trust Badges */}
            <div className="mt-10 pt-6 border-t border-brand-border/60 grid grid-cols-3 gap-4 w-full max-w-[34rem]">
              <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#221a15]">
                <ShieldCheck className="size-4 text-brand-orange shrink-0" />
                <span>Verified Users</span>
              </div>
              <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#221a15]">
                <CheckCircle2 className="size-4 text-brand-orange shrink-0" />
                <span>Safe Deals</span>
              </div>
              <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#221a15]">
                <Sparkles className="size-4 text-brand-orange shrink-0" />
                <span>Instant Post</span>
              </div>
            </div>

          </div>

          {/* Right Image Container with Visual Enhancements */}
          <div className="relative lg:col-span-5 xl:col-span-6 flex justify-center">

            {/* Soft decorative halo behind image */}
            <div className="absolute inset-0 bg-gradient-to-tr from-brand-orange/15 to-brand-brown/10 rounded-3xl blur-2xl transform scale-95" />

            <div className="relative w-full max-w-[540px] lg:max-w-none">
              <div className="relative rounded-3xl p-2 bg-gradient-to-b from-white/60 to-white/20 backdrop-blur-md border border-white/80 shadow-2xl shadow-brand-brown/10">
                <Image
                  src="/images/hero-goods.jpg"
                  alt="A collection of pre-owned items including an armchair, bicycle, laptop, camera and headphones"
                  width={1600}
                  height={901}
                  priority
                  sizes="(min-width: 1024px) 48vw, 100vw"
                  className="h-auto w-full select-none object-contain rounded-2xl"
                />
              </div>

              {/* Floating Stat Card 1 */}
              <div className="absolute -bottom-4 -left-4 sm:bottom-4 sm:-left-6 rounded-2xl bg-white/95 p-3.5 sm:p-4 shadow-xl border border-brand-border/60 backdrop-blur-md flex items-center gap-3 animate-fade-in">
                <div className="flex size-10 items-center justify-center rounded-xl bg-brand-orange/15 text-brand-brown font-bold">
                  <ShieldCheck className="size-5 text-brand-orange" />
                </div>
                <div>
                  <div className="text-xs font-medium text-muted-foreground">100% Protected</div>
                  <div className="text-sm font-bold text-[#221a15]">Verified Listings</div>
                </div>
              </div>

              {/* Floating Stat Card 2 */}
              <div className="hidden sm:flex absolute -top-4 -right-4 rounded-2xl bg-white/95 p-3.5 sm:p-4 shadow-xl border border-brand-border/60 backdrop-blur-md items-center gap-3">
                <div className="flex size-10 items-center justify-center rounded-xl bg-brand-brown/15 text-brand-brown font-bold">
                  <Sparkles className="size-5 text-brand-brown" />
                </div>
                <div>
                  <div className="text-xs font-medium text-muted-foreground">Quality Assured</div>
                  <div className="text-sm font-bold text-[#221a15]">Pre-Owned Goods</div>
                </div>
              </div>

            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
