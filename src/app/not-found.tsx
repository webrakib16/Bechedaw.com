import Link from "next/link";
import { SearchX } from "lucide-react";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <>
      <Navbar />
      <main className="flex flex-1 items-center justify-center bg-background px-5 py-20">
        <div className="max-w-md rounded-3xl border border-brand-border/80 bg-white p-8 text-center shadow-[0_24px_50px_-36px_rgba(111,53,7,0.45)] sm:p-10">
          <span className="mx-auto grid size-16 place-items-center rounded-2xl bg-secondary text-brand-brown-dark">
            <SearchX aria-hidden="true" className="size-8" />
          </span>
          <p className="mt-5 text-xs font-extrabold uppercase tracking-[0.18em] text-brand-orange">
            Error 404
          </p>
          <h1 className="mt-2 font-sans text-3xl font-extrabold tracking-[-0.03em] text-foreground">
            Page Not Found
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            Sorry, we couldn&apos;t find the page or listing you were looking
            for. It may have been moved or sold.
          </p>
          <div className="mt-7 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
            <Button
              asChild
              className="h-11 rounded-xl bg-brand-brown-dark px-6 text-sm font-bold text-white hover:bg-[#5c2c06]"
            >
              <Link href="/">Return Home</Link>
            </Button>
            <Button
              asChild
              variant="outline"
              className="h-11 rounded-xl border-brand-border bg-white px-6 text-sm font-bold"
            >
              <Link href="/browse">Browse Listings</Link>
            </Button>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
