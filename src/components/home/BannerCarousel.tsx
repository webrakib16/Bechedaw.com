"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FocusEvent,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent,
} from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { bannerSlides } from "./banner-slides";

const AUTOPLAY_MS = 6000;
const AUTOPLAY_MS = 3000;
const SWIPE_THRESHOLD = 48;

export default function BannerCarousel() {
  const total = bannerSlides.length;
  const [activeIndex, setActiveIndex] = useState(0);
  const [userPaused, setUserPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [pageVisible, setPageVisible] = useState(true);
  const pointerStart = useRef<{ x: number; y: number } | null>(null);
  const didSwipe = useRef(false);

  const isPaused =
    userPaused || hovered || focused || reducedMotion || !pageVisible;
  const isPaused = hovered || focused || reducedMotion || !pageVisible;

  const goTo = useCallback(
    (index: number) => {
      setActiveIndex(((index % total) + total) % total);
    },
    [total]
  );

  const goPrev = useCallback(() => {
    setActiveIndex((index) => (index - 1 + total) % total);
  }, [total]);

  const goNext = useCallback(() => {
    setActiveIndex((index) => (index + 1) % total);
  }, [total]);

  useEffect(() => {
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncMotion = () => setReducedMotion(motionQuery.matches);
    syncMotion();
    motionQuery.addEventListener("change", syncMotion);

    const syncVisibility = () => setPageVisible(!document.hidden);
    syncVisibility();
    document.addEventListener("visibilitychange", syncVisibility);

    return () => {
      motionQuery.removeEventListener("change", syncMotion);
      document.removeEventListener("visibilitychange", syncVisibility);
    };
  }, []);

  useEffect(() => {
    if (isPaused) return;
    const timer = window.setInterval(() => {
      setActiveIndex((index) => (index + 1) % total);
    }, AUTOPLAY_MS);
    return () => window.clearInterval(timer);
  }, [isPaused, total]);

  function handleFocusCapture(event: FocusEvent<HTMLDivElement>) {
    const nextTarget = event.relatedTarget as Node | null;
    if (nextTarget && event.currentTarget.contains(nextTarget)) return;
    setFocused(true);
  }

  function handleBlurCapture(event: FocusEvent<HTMLDivElement>) {
    const nextTarget = event.relatedTarget as Node | null;
    if (nextTarget && event.currentTarget.contains(nextTarget)) return;
    setFocused(false);
  }

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    pointerStart.current = { x: event.clientX, y: event.clientY };
    didSwipe.current = false;
  }

  function handlePointerUp(event: PointerEvent<HTMLDivElement>) {
    const start = pointerStart.current;
    pointerStart.current = null;
    if (!start) return;

    const deltaX = event.clientX - start.x;
    const deltaY = event.clientY - start.y;

    if (
      Math.abs(deltaX) >= SWIPE_THRESHOLD &&
      Math.abs(deltaX) > Math.abs(deltaY) * 1.3
    ) {
      didSwipe.current = true;
      if (deltaX < 0) goNext();
      else goPrev();
    }
  }

  function handleClickCapture(event: ReactMouseEvent<HTMLDivElement>) {
    if (!didSwipe.current) return;
    didSwipe.current = false;
    event.preventDefault();
    event.stopPropagation();
  }

  return (
    <section
      aria-label="Featured marketplace promotions"
      className="bg-[#161311] py-10 sm:py-12 lg:py-16"
    >
      <div className="mx-auto w-full max-w-[1600px] px-5 sm:px-6 md:px-8 lg:px-12 2xl:px-16">
        <div
          role="region"
          aria-roledescription="carousel"
          aria-label="Promotional banners"
          tabIndex={0}
          onKeyDown={(event) => {
            if (event.key === "ArrowLeft") {
              event.preventDefault();
              goPrev();
            } else if (event.key === "ArrowRight") {
              event.preventDefault();
              goNext();
            } else if (event.key === "Home") {
              event.preventDefault();
              goTo(0);
            } else if (event.key === "End") {
              event.preventDefault();
              goTo(total - 1);
            }
          }}
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
          onFocusCapture={handleFocusCapture}
          onBlurCapture={handleBlurCapture}
          className="relative rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-[#e6c88f]/70 focus-visible:ring-offset-4 focus-visible:ring-offset-[#161311]"
        >
          <div className="relative overflow-hidden rounded-2xl bg-[#1f1b17]">
            <div
              className="flex touch-pan-y transition-transform duration-500 ease-out will-change-transform motion-reduce:transition-none"
              style={{ transform: `translate3d(-${activeIndex * 100}%, 0, 0)` }}
              onPointerDown={handlePointerDown}
              onPointerUp={handlePointerUp}
              onPointerCancel={() => {
                pointerStart.current = null;
              }}
              onClickCapture={handleClickCapture}
            >
              {bannerSlides.map((slide, index) => {
                const isActive = index === activeIndex;
                return (
                  <article
                    key={slide.id}
                    aria-roledescription="slide"
                    aria-label={`${index + 1} of ${total}: ${slide.label}`}
                    aria-hidden={!isActive}
                    className="w-full min-w-0 shrink-0"
                  >
                    <div className="grid items-center gap-8 p-6 sm:p-10 md:grid-cols-2 md:gap-10 lg:h-[460px] lg:gap-14 lg:px-16 lg:py-0 xl:h-[500px] xl:px-20">
                      {/* Left: Headline, short description, primary CTA */}
                      <div className="flex flex-col items-start justify-center">
                        <h2 className="text-balance max-w-lg text-2xl font-bold leading-[1.12] tracking-[-0.03em] text-[#f7f2ea] sm:text-3xl lg:text-[2.6rem] xl:text-[2.9rem]">
                          {slide.title}
                        </h2>

                        <p className="mt-4 max-w-md text-sm leading-relaxed text-[#cfc6b8] sm:text-base">
                          {slide.description}
                        </p>

                        <Button
                          asChild
                          className="mt-7 h-11 gap-2 rounded-full bg-[#e6c88f] px-6 text-sm font-semibold text-[#1a1612] transition-colors hover:bg-[#f0d9ae] focus-visible:ring-[#e6c88f]"
                        >
                          <Link href={slide.ctaHref} tabIndex={isActive ? 0 : -1}>
                            {slide.ctaLabel}
                            <ArrowRight aria-hidden="true" className="size-4" />
                          </Link>
                        </Button>
                      </div>

                      {/* Right: Clean, single product image */}
                      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-[#14110f] lg:aspect-[16/11]">
                        <Image
                          src={slide.image.src}
                          alt={slide.image.alt}
                          fill
                          priority={index === 0}
                          sizes="(min-width: 1024px) 44vw, (min-width: 768px) 46vw, 100vw"
                          className="object-cover"
                        />
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>

            {/* Minimal side arrows */}
            <button
              type="button"
              onClick={goPrev}
              aria-label="Previous banner"
              className="absolute left-3 top-1/2 hidden size-9 -translate-y-1/2 cursor-pointer place-items-center rounded-full bg-[#161311]/70 text-[#f5efe6] transition-colors hover:bg-[#e6c88f] hover:text-[#161311] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e6c88f] md:grid"
            >
              <ChevronLeft aria-hidden="true" className="size-4" />
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="Next banner"
              className="absolute right-3 top-1/2 hidden size-9 -translate-y-1/2 cursor-pointer place-items-center rounded-full bg-[#161311]/70 text-[#f5efe6] transition-colors hover:bg-[#e6c88f] hover:text-[#161311] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e6c88f] md:grid"
            >
              <ChevronRight aria-hidden="true" className="size-4" />
            </button>
          </div>

          {/* Minimal pagination dots + subtle pause/play */}
          <div className="mt-4 flex items-center justify-center gap-3">
            <div className="flex items-center gap-2">
              {bannerSlides.map((slide, index) => {
                const isActive = index === activeIndex;
                return (
                  <button
                    key={slide.id}
                    type="button"
                    onClick={() => goTo(index)}
                    aria-label={`Go to slide ${index + 1}: ${slide.label}`}
                    aria-current={isActive ? "true" : undefined}
                    className={cn(
                      "h-1.5 cursor-pointer rounded-full transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e6c88f]",
                      isActive
                        ? "w-6 bg-[#e6c88f]"
                        : "w-1.5 bg-white/25 hover:bg-white/50"
                    )}
                  />
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setUserPaused((value) => !value)}
              disabled={reducedMotion}
              aria-pressed={userPaused}
              aria-label={
                reducedMotion
                  ? "Autoplay disabled for reduced motion"
                  : userPaused
                    ? "Play carousel"
                    : "Pause carousel"
              }
              className="grid size-7 cursor-pointer place-items-center rounded-full text-white/60 transition-colors hover:bg-white/10 hover:text-[#e6c88f] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e6c88f] disabled:cursor-not-allowed disabled:opacity-40"
            >
              {userPaused || reducedMotion ? (
                <Play aria-hidden="true" className="size-3.5" />
              ) : (
                <Pause aria-hidden="true" className="size-3.5" />
              )}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
