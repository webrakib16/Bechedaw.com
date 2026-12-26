import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  BadgeCheck,
  LockKeyhole,
  Search,
  ShieldCheck,
  Users,
  Wallet,
} from "lucide-react";

const highlights = [
  {
    icon: ShieldCheck,
    label: "Verified Listings",
  },
  {
    icon: Award,
    label: "Quality Products",
  },
  {
    icon: Wallet,
    label: "Great Value",
  },
  {
    icon: Users,
    label: "Community Driven",
  },
] as const;

export default function Hero() {
  return (
    <section className="relative isolate overflow-hidden bg-brand-cream pt-10 sm:pt-12 lg:pt-16">
      {/* Full-bleed background with products spread across the hero */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
      >
        <div className="hero-grid-paper absolute inset-0 opacity-45" />
        <Image
          src="/images/hero-goods.jpg"
          alt=""
          fill
          priority
          sizes="100vw"
          className="select-none object-cover object-[62%_58%] opacity-80 mix-blend-multiply sm:object-[65%_52%] lg:object-[58%_50%]"
        />
        {/* Keep the left-hand copy readable while products show through */}
        <div className="absolute inset-0 bg-brand-cream/55 sm:bg-brand-cream/20 lg:bg-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-brand-cream via-brand-cream/85 to-brand-cream/15 sm:via-brand-cream/70 lg:via-brand-cream/35 lg:to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-brand-cream to-transparent" />
        <div className="absolute -top-40 right-0 size-[520px] rounded-full bg-brand-orange/10 blur-[120px]" />
        <div className="absolute -bottom-24 left-0 size-[380px] rounded-full bg-brand-brown/10 blur-[110px]" />
      </div>

      <div className="relative z-10 mx-auto w-full max-w-[1600px] px-5 sm:px-6 md:px-8 lg:px-12 2xl:px-16">
        <div className="relative grid items-center gap-12 lg:min-h-[30rem] lg:grid-cols-12 lg:gap-10 xl:gap-14">
          {/* Left: Copy & CTAs */}
          <div className="flex flex-col items-start lg:col-span-6">
            <div className="inline-flex items-center rounded-full border border-brand-border bg-white/90 px-4 py-2 text-xs font-extrabold uppercase tracking-[0.16em] text-brand-brown shadow-[0_8px_20px_-16px_rgba(111,53,7,0.5)] backdrop-blur-sm sm:text-[0.8rem]">
              The Smart Way to Buy &amp; Sell Locally
            </div>

            <h1 className="text-balance mt-6 font-sans text-[2.3rem] font-extrabold leading-[1.06] tracking-[-0.04em] text-foreground sm:text-[3.25rem] lg:text-[3.15rem] xl:text-[3.9rem]">
              Buy &amp; Sell{" "}
              <span className="inline-block whitespace-nowrap text-brand-brown-dark">
                Pre-Owned Goods
              </span>{" "}
              <span className="block">Safely &amp; Easily</span>
            </h1>

            <p className="mt-6 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              A trusted community marketplace to buy and sell quality pre-owned
              items at great prices. Connect with verified buyers and sellers
              across Bangladesh.
            </p>

            <div className="mt-8 flex w-full flex-col gap-3.5 sm:w-auto sm:flex-row sm:items-center">
              <Link
                href="/sign-up?role=sell"
                className="group inline-flex h-13 items-center justify-center gap-2.5 rounded-xl bg-brand-brown-dark px-7 text-base font-bold text-white shadow-[0_18px_32px_-18px_rgba(111,53,7,0.75)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#5c2c06] hover:shadow-[0_22px_38px_-18px_rgba(111,53,7,0.8)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange focus-visible:ring-offset-2"
              >
                <span>Start Selling</span>
                <ArrowRight
                  aria-hidden="true"
                  className="size-4.5 transition-transform duration-300 group-hover:translate-x-0.5"
                  strokeWidth={2.5}
                />
              </Link>

              <Link
                href="/browse"
                className="group inline-flex h-13 items-center justify-center gap-2.5 rounded-xl border border-brand-brown-dark/20 bg-white px-7 text-base font-bold text-brand-brown-dark shadow-[0_10px_24px_-20px_rgba(111,53,7,0.55)] transition-all duration-300 hover:-translate-y-0.5 hover:border-brand-brown-dark/40 hover:bg-brand-cream focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange focus-visible:ring-offset-2"
              >
                <Search
                  aria-hidden="true"
                  className="size-4.5 text-brand-brown transition-transform duration-300 group-hover:scale-110"
                  strokeWidth={2.2}
                />
                <span>Explore Listings</span>
              </Link>
            </div>
          </div>

          {/* Floating trust cards — detached from any product card */}
          <div className="pointer-events-none absolute right-0 top-2 z-20 hidden items-center gap-3 rounded-2xl border border-brand-border/80 bg-white/95 p-3.5 shadow-[0_20px_45px_-24px_rgba(111,53,7,0.45)] backdrop-blur-sm lg:flex">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#fde3cc] text-brand-brown-dark">
              <BadgeCheck
                aria-hidden="true"
                className="size-5"
                strokeWidth={2}
              />
            </span>
            <span>
              <span className="block text-xs font-medium text-muted-foreground">
                Admin-Approved
              </span>
              <span className="block text-sm font-extrabold text-foreground">
                Verified Sellers
              </span>
            </span>
          </div>

          <div className="pointer-events-none absolute bottom-0 left-[calc(50%-0.75rem)] z-20 hidden translate-y-1/2 items-center gap-3 rounded-2xl border border-brand-border/80 bg-white/95 p-3.5 shadow-[0_20px_45px_-24px_rgba(111,53,7,0.45)] backdrop-blur-sm lg:flex">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#fde3cc] text-brand-brown-dark">
              <LockKeyhole
                aria-hidden="true"
                className="size-5"
                strokeWidth={2}
              />
            </span>
            <span>
              <span className="block text-xs font-medium text-muted-foreground">
                Protected Checkout
              </span>
              <span className="block text-sm font-extrabold text-foreground">
                Secure Payments
              </span>
            </span>
          </div>
        </div>

        {/* Feature Highlights Bar — centered on the Hero / next-section boundary */}
        <div className="relative z-20 mt-4 translate-y-1/2 overflow-hidden rounded-2xl border border-brand-border/80 bg-white shadow-[0_18px_45px_-36px_rgba(111,53,7,0.4)] sm:mt-6">
          <div className="grid grid-cols-4">
            {highlights.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.label}
                  className="flex flex-col items-center justify-center gap-1.5 px-2 py-3 text-center sm:gap-2 sm:px-3 sm:py-4 lg:flex-row lg:gap-3.5 lg:px-6 lg:py-5 lg:text-left"
                >
                  <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-[#fde3cc] text-brand-brown-dark sm:size-10 lg:size-11 lg:rounded-xl">
                    <Icon
                      aria-hidden="true"
                      className="size-4 sm:size-5"
                      strokeWidth={2}
                    />
                  </span>
                  <span className="text-[0.68rem] font-extrabold leading-tight tracking-[-0.01em] text-foreground sm:text-xs lg:text-[0.95rem] lg:leading-normal">
                    {item.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
