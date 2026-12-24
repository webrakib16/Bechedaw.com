import type { Metadata } from "next";
import Image from "next/image";
import { getSafeRedirectPath } from "@/lib/redirect";
import SignUpForm from "./_components/SignUpForm";

export const metadata: Metadata = {
  title: "Sign Up — Bechedaw.com",
};

export default async function SignUpPage({
  searchParams,
}: {
  searchParams: Promise<{
    role?: string | string[];
    next?: string | string[];
  }>;
}) {
  const { role, next } = await searchParams;
  const roleValue = Array.isArray(role) ? role[0] : role;
  const defaultRole =
    roleValue === "sell" || roleValue === "seller" ? "seller" : "user";
  const nextPath = getSafeRedirectPath(next);

  return (
    <main className="relative flex flex-1 items-center overflow-hidden px-5 py-10 sm:px-8 lg:px-10 lg:py-14 xl:px-16">
      <div className="relative z-10 mx-auto grid w-full max-w-[1560px] items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:gap-8 xl:gap-14">
        {/* Left brand panel */}
        <div className="mx-auto w-full max-w-[40rem]">
          <h1 className="font-sans text-[2.7rem] font-extrabold leading-[1.03] tracking-[-0.045em] text-[#221a15] sm:text-6xl lg:text-[3.4rem] xl:text-[4.2rem] 2xl:text-[4.65rem]">
            Buy &amp; Sell
            <span className="block text-brand-brown">Pre-Owned Goods</span>
          </h1>

          <p className="mt-5 max-w-[30rem] text-lg leading-[1.5] text-muted-foreground sm:text-xl">
            A community marketplace to buy and sell pre-owned items safely and
            easily.
          </p>

          <div className="mt-5 hidden lg:block">
            <Image
              src="/images/hero-goods.jpg"
              alt="Pre-owned furniture, bicycle, laptop, camera and headphones"
              width={1600}
              height={901}
              priority
              sizes="(min-width: 1536px) 660px, (min-width: 1024px) 48vw, 640px"
              className="h-auto w-full select-none object-contain"
            />
          </div>
        </div>

        {/* Right form card */}
        <div className="mx-auto w-full max-w-[720px]">
          <SignUpForm defaultRole={defaultRole} nextPath={nextPath} />
        </div>
      </div>
    </main>
  );
}
