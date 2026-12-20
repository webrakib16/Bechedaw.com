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

export default function Footer() {
  const [email, setEmail] = useState("");
  const year = new Date().getFullYear();

  function handleSubscribe(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    toast.success(
      "Thanks for subscribing! Newsletter delivery will start once the backend is connected."
    );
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

            <div className="mt-6 flex items-center gap-2">
              <a
                href="https://x.com"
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
                  <path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932Zm-1.291 19.491h2.039L6.486 3.24H4.298Z" />
                </svg>
              </a>
            </div>
          </div>

          {/* Quick links */}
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
              UI preview — newsletter delivery will be connected with the
              backend.
            </p>
          </div>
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
