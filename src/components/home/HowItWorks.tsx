import Link from "next/link";
import { ArrowRight } from "lucide-react";
import Reveal from "@/components/shared/Reveal";
import { Button } from "@/components/ui/button";
import {
  AccountArt,
  BoxArt,
  ReviewArt,
  ShieldArt,
} from "./HowItWorksArt";

const steps = [
  {
    title: "Create an Account",
    description: "Sign up as a buyer or seller in just a few seconds.",
    Art: AccountArt,
  },
  {
    title: "List or Browse Items",
    description:
      "Sell your pre-owned items with photos and details or explore listings from others.",
    Art: BoxArt,
  },
  {
    title: "Make a Secure Deal",
    description:
      "Connect with the seller, agree on the price, and complete the transaction safely.",
    Art: ShieldArt,
  },
  {
    title: "Receive & Review",
    description:
      "Get your item, confirm the delivery, and leave a review to help the community.",
    Art: ReviewArt,
  },
];

export default function HowItWorks() {
  return (
    <section className="relative overflow-hidden bg-[#fdfaf5] py-16 sm:py-20 lg:py-24">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 -top-24 size-64 rounded-full bg-[#fbe4cf]/80 blur-2xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 -right-28 size-96 rounded-full bg-[#fbe4cf]/70 blur-2xl"
      />

      <div className="relative mx-auto w-full max-w-[1600px] px-5 sm:px-6 md:px-8 lg:px-12 2xl:px-16">
        <Reveal className="mx-auto max-w-3xl text-center">
          <p className="inline-flex items-center rounded-full bg-[#fde3cc] px-5 py-2 text-sm font-extrabold tracking-[-0.01em] text-[#4a2410]">
            How It Works
          </p>
          <h2 className="text-balance mt-5 font-sans text-[2.05rem] font-extrabold leading-[1.08] tracking-[-0.04em] text-[#1d1613] sm:text-5xl xl:text-[3.5rem]">
            How <span className="text-brand-brown-dark">Bechedaw.com</span>{" "}
            Works
          </h2>
          <p className="mt-4 text-base leading-relaxed text-[#6f625a] sm:text-xl">
            Buy and sell pre-owned goods in four simple steps.
          </p>
        </Reveal>

        <div className="mt-12 grid gap-x-8 gap-y-5 sm:grid-cols-2 xl:grid-cols-4 xl:gap-x-11">
          {steps.map((step, index) => (
            <Reveal
              key={step.title}
              delay={index * 0.07}
              className="relative h-full"
            >
              <article className="group flex h-full flex-col rounded-[1.75rem] border border-[#f3e7da] bg-white p-6 shadow-[0_18px_45px_-32px_rgba(111,53,7,0.35)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_28px_55px_-32px_rgba(111,53,7,0.45)] sm:p-7 xl:p-6 2xl:p-7">
                <span className="inline-flex w-fit items-center rounded-full bg-[#fde3cc] px-4 py-1.5 text-sm font-extrabold tracking-[-0.01em] text-[#4a2410]">
                  Step {index + 1}
                </span>
                <h3 className="mt-5 text-xl font-extrabold leading-snug tracking-[-0.025em] text-[#1d1613] sm:text-[1.35rem]">
                  {step.title}
                </h3>
                <p className="mt-3 text-[0.95rem] leading-relaxed text-[#6f625a]">
                  {step.description}
                </p>
                <div className="mt-7 flex flex-1 items-end justify-center">
                  <step.Art className="h-auto w-full max-w-[260px] transition-transform duration-500 group-hover:scale-[1.03] sm:max-w-[300px] xl:max-w-[250px] 2xl:max-w-[270px]" />
                </div>
              </article>

              {index < steps.length - 1 ? (
                <span
                  aria-hidden="true"
                  className="absolute -right-[42px] top-1/2 z-10 hidden size-10 -translate-y-1/2 place-items-center rounded-full border border-[#f5e3d0] bg-[#fffaf5] text-brand-brown-dark shadow-[0_8px_18px_-10px_rgba(111,53,7,0.55)] xl:grid"
                >
                  <ArrowRight className="size-4" strokeWidth={2.4} />
                </span>
              ) : null}
            </Reveal>
          ))}
        </div>

        <Reveal delay={0.1} className="mt-12 flex justify-center">
          <Button
            asChild
            className="group/cta h-13 gap-2.5 rounded-full bg-brand-brown-dark px-7 text-base font-bold text-white shadow-[0_20px_35px_-20px_var(--brand-brown-dark)] hover:bg-[#5c2c06] focus-visible:border-brand-orange focus-visible:ring-brand-orange/30"
          >
            <Link href="/sign-up">
              Start Buying &amp; Selling
              <ArrowRight
                aria-hidden="true"
                className="size-4.5 transition-transform duration-300 group-hover/cta:translate-x-0.5"
                strokeWidth={2.4}
              />
            </Link>
          </Button>
        </Reveal>
      </div>
    </section>
  );
}
