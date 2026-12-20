import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import Reveal from "@/components/shared/Reveal";
import { Button } from "@/components/ui/button";

const perks = [
  "Create a seller profile in minutes",
  "Admin-moderated listings",
  "Secure payments with order records",
];

export default function SellCta() {
  return (
    <section className="bg-background pb-16 pt-2 sm:pb-20 lg:pb-24">
      <div className="mx-auto w-full max-w-[1600px] px-5 sm:px-6 md:px-8 lg:px-12 2xl:px-16">
        <Reveal>
          <div className="relative overflow-hidden rounded-3xl border border-[#f0d6b8] bg-[#fbe7d2] px-6 py-12 sm:px-10 lg:px-14 lg:py-16">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-16 -top-20 size-56 rounded-full bg-brand-orange/20"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-24 left-1/3 size-64 rounded-full bg-white/40"
            />

            <div className="relative grid items-center gap-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] lg:gap-12">
              <div>
                <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-brand-brown-dark">
                  Ready to declutter?
                </p>
                <h2 className="text-balance mt-3 max-w-2xl text-3xl font-extrabold leading-[1.1] tracking-[-0.035em] text-[#241b16] sm:text-4xl">
                  Turn your pre-loved items into cash
                </h2>
                <p className="mt-4 max-w-xl text-base leading-relaxed text-[#5f4a3a] sm:text-lg">
                  List what you no longer need, reach buyers across Bangladesh,
                  and keep more of what you earn.
                </p>

                <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                  <Button
                    asChild
                    className="h-12 gap-2 rounded-xl bg-brand-brown-dark px-6 text-sm font-bold text-white hover:bg-[#5c2c06]"
                  >
                    <Link href="/sign-up?role=sell">
                      Start Selling
                      <ArrowRight
                        aria-hidden="true"
                        className="size-4"
                        strokeWidth={2.5}
                      />
                    </Link>
                  </Button>
                  <Button
                    asChild
                    variant="outline"
                    className="h-12 rounded-xl border-brand-brown-dark/20 bg-white/70 px-6 text-sm font-bold text-brand-brown-dark hover:bg-white"
                  >
                    <Link href="/browse">Browse Listings</Link>
                  </Button>
                </div>
              </div>

              <ul className="grid gap-3">
                {perks.map((perk) => (
                  <li
                    key={perk}
                    className="flex items-center gap-3 rounded-xl border border-white/70 bg-white/60 px-4 py-3 text-sm font-semibold text-[#4a2a12]"
                  >
                    <Check
                      aria-hidden="true"
                      className="size-4 shrink-0 text-brand-brown-dark"
                      strokeWidth={3}
                    />
                    {perk}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
