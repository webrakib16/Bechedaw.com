import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="relative flex min-h-screen flex-1 flex-col bg-brand-cream">
      <header className="sticky top-0 z-40 border-b border-brand-border/70 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[1600px] items-center justify-between px-4 sm:px-6 lg:px-10">
          <Link
            href="/"
            aria-label="Go to Bechedaw.com home page"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange"
          >
            <Image
              src="/images/bechedaw-logo.png"
              alt="Bechedaw.com logo"
              width={1006}
              height={1112}
              priority
              className="h-9 w-auto object-contain sm:h-10"
            />
            <span className="font-sans text-[1.35rem] font-extrabold leading-none tracking-[-0.04em] text-foreground sm:text-[1.5rem]">
              Bechedaw<span className="text-brand-orange">.com</span>
            </span>
          </Link>
        </div>
      </header>
      {children}
    </div>
  );
}
