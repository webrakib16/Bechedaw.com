import {
  BadgeCheck,
  ClipboardCheck,
  LockKeyhole,
  Sparkles,
  Star,
  type LucideIcon,
} from "lucide-react";
import Reveal from "@/components/shared/Reveal";
import { cn } from "@/lib/utils";
import SectionHeading from "./SectionHeading";

const benefits: {
  icon: LucideIcon;
  title: string;
  description: string;
}[] = [
  {
    icon: BadgeCheck,
    title: "Verified Sellers",
    description:
      "Every seller is reviewed and approved by our team before their listings go live.",
  },
  {
    icon: ClipboardCheck,
    title: "Moderated Listings",
    description:
      "Listings are checked for accuracy and quality, so what you see is what you get.",
  },
  {
    icon: LockKeyhole,
    title: "Secure Payments",
    description:
      "Pay through trusted gateways with order records kept for both buyers and sellers.",
  },
  {
    icon: Star,
    title: "Community Reviews",
    description:
      "Honest ratings and reviews from real buyers help you shop with confidence.",
  },
  {
    icon: Sparkles,
    title: "AI Shopping Assistant",
    description:
      "Describe what you need and get smart product suggestions from the marketplace.",
  },
];

export default function WhyChoose() {
  return (
    <section className="relative overflow-hidden bg-brand-brown-dark py-16 sm:py-20 lg:py-24">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 top-10 size-72 rounded-full bg-white/5"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-28 -left-20 size-80 rounded-full bg-white/5"
      />

      <div className="relative mx-auto w-full max-w-[1600px] px-5 sm:px-6 md:px-8 lg:px-12 2xl:px-16">
        <Reveal>
          <SectionHeading
            eyebrow="Built on trust"
            title="Why Choose Bechedaw.com?"
            description="A marketplace designed to make buying and selling pre-owned goods safer, simpler and more rewarding."
            tone="dark"
          />
        </Reveal>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-6 lg:gap-5">
          {benefits.map((benefit, index) => {
            const Icon = benefit.icon;
            return (
              <Reveal
                key={benefit.title}
                delay={(index % 3) * 0.05}
                className={cn(
                  "h-full",
                  index < 3 ? "lg:col-span-2" : "lg:col-span-3"
                )}
              >
                <div className="flex h-full items-start gap-4 rounded-2xl border border-white/10 bg-white/[0.06] p-5 transition-colors duration-300 hover:border-brand-orange/40 hover:bg-white/[0.1] sm:p-6">
                  <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-brand-orange/15 text-brand-orange">
                    <Icon
                      aria-hidden="true"
                      className="size-5"
                      strokeWidth={2}
                    />
                  </span>
                  <div>
                    <h3 className="text-base font-bold text-white">
                      {benefit.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-white/70">
                      {benefit.description}
                    </p>
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
