import type { Metadata } from "next";
import { getSafeRedirectPath } from "@/lib/redirect";
import LoginForm from "./_components/LoginForm";

export const metadata: Metadata = {
  title: "Log In — Bechedaw.com",
};

type PageProps = {
  searchParams: Promise<{
    next?: string | string[];
    role?: string | string[];
  }>;
};

export default async function SignInPage({ searchParams }: PageProps) {
  const { next } = await searchParams;
  const nextPath = getSafeRedirectPath(next);

  return (
    <main className="relative flex flex-1 items-center justify-center overflow-hidden px-5 py-10 sm:px-8 lg:py-14">
      {/* Soft background shapes */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute -right-28 -top-32 size-[32rem] rounded-full bg-[#fbe7d2]" />
        <div className="absolute -bottom-40 -left-32 size-[30rem] rounded-full bg-[#f8dfc4]/80" />
        <div className="absolute -bottom-24 right-8 size-[24rem] rounded-full bg-[#fbe7d2]/70" />
      </div>

      <div className="relative z-10 w-full max-w-[680px]">
        <LoginForm nextPath={nextPath} />
      </div>
    </main>
  );
}
