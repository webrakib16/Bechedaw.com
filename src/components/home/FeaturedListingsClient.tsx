"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  PackageSearch,
} from "lucide-react";
import ListingCard from "@/components/ListingCard";
import Reveal from "@/components/shared/Reveal";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { ListingWithDetails } from "@/types";
import SectionHeading from "./SectionHeading";

const FEATURED_LIMIT = 9;

export default function FeaturedListingsClient({
  listings,
}: {
  listings: ListingWithDetails[];
}) {
  const items = listings.slice(0, FEATURED_LIMIT);
  const trackRef = useRef<HTMLDivElement>(null);
  const [visibleCount, setVisibleCount] = useState(3);
  const [activeIndex, setActiveIndex] = useState(0);
  const [offset, setOffset] = useState(0);

  const maxIndex = Math.max(0, items.length - Math.min(visibleCount, items.length));
  const currentIndex = Math.min(activeIndex, maxIndex);
  const totalPositions = maxIndex + 1;

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 1024px)");
    const tablet = window.matchMedia("(min-width: 640px)");

    function updateVisibleCount() {
      setVisibleCount(desktop.matches ? 3 : tablet.matches ? 2 : 1);
    }

    updateVisibleCount();
    desktop.addEventListener("change", updateVisibleCount);
    tablet.addEventListener("change", updateVisibleCount);

    return () => {
      desktop.removeEventListener("change", updateVisibleCount);
      tablet.removeEventListener("change", updateVisibleCount);
    };
  }, []);

  useEffect(() => {
    function updateOffset() {
      const track = trackRef.current;
      const first = track?.children[0] as HTMLElement | undefined;
      const target = track?.children[currentIndex] as HTMLElement | undefined;
      if (!first || !target) {
        setOffset(0);
        return;
      }
      setOffset(target.offsetLeft - first.offsetLeft);
    }

    updateOffset();
    window.addEventListener("resize", updateOffset);

    const observer =
      typeof ResizeObserver === "undefined"
        ? null
        : new ResizeObserver(updateOffset);
    if (observer && trackRef.current) observer.observe(trackRef.current);

    return () => {
      window.removeEventListener("resize", updateOffset);
      observer?.disconnect();
    };
  }, [currentIndex, visibleCount, items.length]);

  function goTo(index: number) {
    const nextIndex = Math.max(0, Math.min(index, maxIndex));
    const track = trackRef.current;
    const first = track?.children[0] as HTMLElement | undefined;
    const target = track?.children[nextIndex] as HTMLElement | undefined;

    if (first && target) {
      setOffset(target.offsetLeft - first.offsetLeft);
    }
    setActiveIndex(nextIndex);
  }

  const rangeStart = items.length === 0 ? 0 : currentIndex + 1;
  const rangeEnd = Math.min(items.length, currentIndex + visibleCount);

  return (
    <section className="bg-white py-16 sm:py-20 lg:py-24">
      <div className="mx-auto w-full max-w-[1600px] px-5 sm:px-6 md:px-8 lg:px-12 2xl:px-16">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <Reveal>
            <SectionHeading
              eyebrow="Fresh from the community"
              title="Featured Listings"
              description="The newest approved items from verified sellers across Bangladesh, updated automatically."
            />
          </Reveal>

          <Reveal delay={0.1}>
            <Button
              asChild
              variant="outline"
              className="h-11 rounded-xl border-brand-border bg-white px-5 text-sm font-bold text-brand-brown-dark hover:bg-secondary"
            >
              <Link href="/browse">
                Browse All Listings
                <ArrowRight
                  aria-hidden="true"
                  className="size-4"
                  strokeWidth={2.5}
                />
              </Link>
            </Button>
          </Reveal>
        </div>

        {items.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-dashed border-brand-border bg-[#fdfaf5] px-6 py-16 text-center">
            <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-secondary text-brand-brown-dark">
              <PackageSearch
                aria-hidden="true"
                className="size-7"
                strokeWidth={1.8}
              />
            </span>
            <h3 className="mt-5 text-xl font-extrabold tracking-[-0.02em] text-foreground">
              No listings yet
            </h3>
            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
              New approved listings will appear here as sellers add them. Check
              back soon or explore everything currently on the marketplace.
            </p>
            <Button
              asChild
              className="mt-6 h-11 rounded-xl bg-brand-brown-dark px-5 text-sm font-bold text-white hover:bg-[#5c2c06]"
            >
              <Link href="/browse">Browse All Listings</Link>
            </Button>
          </div>
        ) : (
          <Reveal delay={0.08}>
            <div className="relative mt-10">
              <div className="relative">
                {/* Side tab navigation */}
                <button
                  type="button"
                  onClick={() => goTo(currentIndex - 1)}
                  disabled={currentIndex <= 0}
                  aria-label="Previous listings"
                  className="absolute -left-3 top-1/2 z-20 grid h-14 w-9 -translate-y-1/2 cursor-pointer place-items-center rounded-xl border border-brand-border bg-white text-brand-brown-dark shadow-[0_10px_26px_-14px_rgba(111,53,7,0.55)] transition-all hover:border-brand-brown-dark hover:bg-brand-brown-dark hover:text-white disabled:pointer-events-none disabled:opacity-35 disabled:shadow-none sm:-left-4 sm:h-16 sm:w-10 lg:-left-5"
                >
                  <ChevronLeft
                    aria-hidden="true"
                    className="size-5"
                    strokeWidth={2.4}
                  />
                </button>

                <button
                  type="button"
                  onClick={() => goTo(currentIndex + 1)}
                  disabled={currentIndex >= maxIndex}
                  aria-label="Next listings"
                  className="absolute -right-3 top-1/2 z-20 grid h-14 w-9 -translate-y-1/2 cursor-pointer place-items-center rounded-xl border border-brand-border bg-white text-brand-brown-dark shadow-[0_10px_26px_-14px_rgba(111,53,7,0.55)] transition-all hover:border-brand-brown-dark hover:bg-brand-brown-dark hover:text-white disabled:pointer-events-none disabled:opacity-35 disabled:shadow-none sm:-right-4 sm:h-16 sm:w-10 lg:-right-5"
                >
                  <ChevronRight
                    aria-hidden="true"
                    className="size-5"
                    strokeWidth={2.4}
                  />
                </button>

                {/* Three-card viewport; shifts one card per step */}
                <div className="-mx-1 -my-2 overflow-hidden px-1 py-2">
                  <div
                    ref={trackRef}
                    className="relative flex gap-4 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none sm:gap-5 lg:gap-6"
                    style={{ transform: `translate3d(-${offset}px, 0, 0)` }}
                  >
                    {items.map((listing) => (
                      <div
                        key={listing.id}
                        className="w-full shrink-0 sm:w-[calc((100%_-_1.25rem)/2)] lg:w-[calc((100%_-_3rem)/3)]"
                      >
                        <ListingCard listing={listing} variant="grid" />
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Pagination */}
              <div className="mt-7 flex flex-col items-center gap-2.5">
                {totalPositions > 1 ? (
                  <div
                    role="navigation"
                    aria-label="Featured listings pagination"
                    className="flex items-center justify-center gap-1"
                  >
                    {Array.from({ length: totalPositions }, (_, index) => (
                      <button
                        key={index}
                        type="button"
                        onClick={() => goTo(index)}
                        aria-label={`Show listings ${index + 1} to ${Math.min(
                          items.length,
                          index + visibleCount
                        )}`}
                        aria-current={
                          index === currentIndex ? "true" : undefined
                        }
                        className="group grid h-8 min-w-8 cursor-pointer place-items-center rounded-lg px-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange"
                      >
                        <span
                          className={cn(
                            "block h-1.5 rounded-full transition-all duration-300",
                            index === currentIndex
                              ? "w-5 bg-brand-brown-dark"
                              : "w-1.5 bg-brand-border group-hover:bg-brand-brown/60"
                          )}
                        />
                      </button>
                    ))}
                  </div>
                ) : null}

                <p className="text-xs font-medium text-muted-foreground">
                  Showing{" "}
                  <span className="font-extrabold text-foreground">
                    {rangeStart}–{rangeEnd}
                  </span>{" "}
                  of{" "}
                  <span className="font-extrabold text-foreground">
                    {items.length}
                  </span>{" "}
                  latest listings
                </p>
              </div>
            </div>
          </Reveal>
        )}
      </div>
    </section>
  );
}
