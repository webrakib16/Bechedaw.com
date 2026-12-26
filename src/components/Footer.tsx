"use client";

import { useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { Mail, MapPin, Phone, Send } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";

const quickLinks = [
  { label: "Home", href: "/" },
  { label: "Browse Listings", href: "/browse" },
  { label: "Categories", href: "/categories" },
  { label: "About Us", href: "/about" },
  { label: "Contact", href: "/contact" },
];

const companyLinks = [
  { label: "About Us", href: "/about" },
  { label: "Contact", href: "/contact" },
  { label: "Terms of Service", href: "/terms" },
  { label: "Privacy Policy", href: "/privacy" },
];

const paymentPartners = [
  {
    name: "Stripe",
    src: "/images/partners/stripe.svg",
    width: 512,
    height: 213,
  },
  {
    name: "bKash",
    src: "/images/partners/bkash.svg",
    width: 1434,
    height: 624,
  },
  {
    name: "Nagad",
    src: "/images/partners/nagad.png",
    width: 2400,
    height: 1086,
  },
  {
    name: "Islami Bank Bangladesh",
    src: "/images/partners/islami-bank.svg",
    width: 200,
    height: 40,
  },
  {
    name: "BRAC Bank",
    src: "/images/partners/brac-bank.svg",
    width: 200,
    height: 51,
  },
  {
    name: "Dutch-Bangla Bank",
    src: "/images/partners/dbbl.svg",
    width: 737,
    height: 117,
  },
  {
    name: "City Bank",
    src: "/images/partners/city-bank.svg",
    width: 200,
    height: 142,
  },
];

/* Footer component */
export default function Footer() {
  const [email, setEmail] = useState("");
  const year = new Date().getFullYear();

  function handleSubscribe(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    toast.success("Thanks for subscribing to Bechedaw.com updates!");
    setEmail("");
  }

  return (
    <footer className="bg-[#221812] text-white">
      <div className="mx-auto w-full max-w-[1600px] px-5 py-14 sm:px-6 md:px-8 lg:px-12 lg:py-16 2xl:px-16">
        <div className="grid gap-12 lg:grid-cols-[1.4fr_0.7fr_0.8fr_1.2fr] lg:gap-10">
          {/* Brand + contact */}
          <div>
            <Link
              href="/"
              aria-label="Bechedaw.com home"
              className="inline-flex items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange"
            >
              <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-[#fff9f2]">
                <Image
                  src="/images/bechedaw-logo.png"
                  alt=""
                  width={1006}
                  height={1112}
                  className="h-9 w-auto object-contain"
                />
              </span>
              <span className="font-sans text-[1.45rem] font-extrabold leading-none tracking-[-0.04em] text-white">
                Bechedaw<span className="text-brand-orange">.com</span>
              </span>
            </Link>

            <p className="mt-5 max-w-sm text-sm leading-relaxed text-white/65">
              A community marketplace to buy and sell pre-owned goods safely
              and easily — built for buyers, sellers and the neighbourhoods
              they share.
            </p>

            <ul className="mt-6 grid gap-3 text-sm text-white/65">
              <li className="flex items-start gap-2.5">
                <MapPin
                  aria-hidden="true"
                  className="mt-0.5 size-4 shrink-0 text-brand-orange"
                />
                Dhaka, Bangladesh
              </li>
              <li>
                <a
                  href="mailto:support@bechedaw.com"
                  className="inline-flex items-center gap-2.5 transition-colors hover:text-white"
                >
                  <Mail
                    aria-hidden="true"
                    className="size-4 shrink-0 text-brand-orange"
                  />
                  support@bechedaw.com
                </a>
              </li>
              <li>
                <a
                  href="tel:+8801700000000"
                  className="inline-flex items-center gap-2.5 transition-colors hover:text-white"
                >
                  <Phone
                    aria-hidden="true"
                    className="size-4 shrink-0 text-brand-orange"
                  />
                  +880 1700-000000
                </a>
              </li>
            </ul>

            <div className="mt-6 flex items-center gap-2.5">
              <a
                href="https://www.linkedin.com/company/bechedaw/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Bechedaw.com on LinkedIn"
                className="grid size-10 place-items-center rounded-xl border border-white/15 bg-white/5 text-white/75 transition-colors hover:border-brand-orange/50 hover:bg-brand-orange/15 hover:text-brand-orange focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange"
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  className="size-4"
                >
                  <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.225 0z" />
                </svg>
              </a>
              <a
                href="https://x.com/bechedaw"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Bechedaw.com on X"
                className="grid size-10 place-items-center rounded-xl border border-white/15 bg-white/5 text-white/75 transition-colors hover:border-brand-orange/50 hover:bg-brand-orange/15 hover:text-brand-orange focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange"
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  className="size-4"
                >
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </a>
              <a
                href="https://www.facebook.com/bechedaw"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Bechedaw.com on Facebook"
                className="grid size-10 place-items-center rounded-xl border border-white/15 bg-white/5 text-white/75 transition-colors hover:border-brand-orange/50 hover:bg-brand-orange/15 hover:text-brand-orange focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange"
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  className="size-4"
                >
                  <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                </svg>
              </a>
              <a
                href="https://www.instagram.com/bechedaw/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Bechedaw.com on Instagram"
                className="grid size-10 place-items-center rounded-xl border border-white/15 bg-white/5 text-white/75 transition-colors hover:border-brand-orange/50 hover:bg-brand-orange/15 hover:text-brand-orange focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange"
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  className="size-4"
                >
                  <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                </svg>
              </a>
            </div>
          </div>

          {/* Quick links Start here*/}
          <div>
            <h3 className="text-sm font-extrabold uppercase tracking-[0.14em] text-white">
              Quick Links
            </h3>
            <ul className="mt-5 grid gap-3 text-sm text-white/65">
              {quickLinks.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="transition-colors hover:text-brand-orange"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company */}
          <div>
            <h3 className="text-sm font-extrabold uppercase tracking-[0.14em] text-white">
              Company
            </h3>
            <ul className="mt-5 grid gap-3 text-sm text-white/65">
              {companyLinks.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="transition-colors hover:text-brand-orange"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href="/sign-up?role=sell"
                  className="transition-colors hover:text-brand-orange"
                >
                  Become a Seller
                </Link>
              </li>
            </ul>
          </div>

          {/* Newsletter */}
          <div>
            <h3 className="text-sm font-extrabold uppercase tracking-[0.14em] text-white">
              Newsletter
            </h3>
            <p className="mt-5 text-sm leading-relaxed text-white/65">
              Get fresh listings and marketplace updates in your inbox. No
              spam, unsubscribe anytime.
            </p>
            <form
              onSubmit={handleSubscribe}
              className="mt-5 flex flex-col gap-2.5 sm:flex-row lg:flex-col xl:flex-row"
            >
              <label htmlFor="newsletter-email" className="sr-only">
                Email address
              </label>
              <Input
                id="newsletter-email"
                type="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@example.com"
                autoComplete="email"
                className="h-11 rounded-xl border-white/15 bg-white/5 text-sm text-white placeholder:text-white/40 focus-visible:border-brand-orange focus-visible:ring-brand-orange/25"
              />
              <Button
                type="submit"
                className="h-11 shrink-0 gap-2 rounded-xl bg-brand-orange px-4 text-sm font-bold text-[#24160b] hover:bg-[#ffa23f]"
              >
                Subscribe
                <Send aria-hidden="true" className="size-4" />
              </Button>
            </form>
            <p className="mt-3 text-xs leading-relaxed text-white/45">
              Weekly marketplace highlights and featured deals.
            </p>
          </div>
        </div>

        {/* Payment & banking partners  */}
        <div className="mt-12 flex flex-col items-center">
          <p className="text-[0.65rem] font-extrabold uppercase tracking-[0.2em] text-white/40">
            Secure Payments &amp; Banking Partners
          </p>
          <ul
            aria-label="Accepted payment methods and banking partners"
            className="mt-4 grid w-full max-w-[820px] grid-cols-2 gap-2.5 sm:grid-cols-4"
          >
            {paymentPartners.map((partner) => (
              <li
                key={partner.name}
                className="flex h-12 items-center justify-center rounded-xl border border-white/10 bg-[#fbf5ec] px-3.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.65)]"
              >
                <Image
                  src={partner.src}
                  alt={partner.name}
                  width={partner.width}
                  height={partner.height}
                  unoptimized
                  className="h-auto max-h-[24px] w-auto max-w-[112px] object-contain"
                />
              </li>
            ))}
          </ul>
        </div>

        <Separator className="my-10 bg-white/10" />

        <div className="flex flex-col gap-4 text-sm text-white/55 sm:flex-row sm:items-center sm:justify-between">
          <p>© {year} Bechedaw.com. All rights reserved.</p>
          <p className="text-white/45">
            Buy &amp; sell pre-owned goods, together.
          </p>
        </div>
      </div>
    </footer>
  );
}
