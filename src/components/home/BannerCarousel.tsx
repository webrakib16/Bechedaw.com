"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FocusEvent,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent,
} from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { bannerSlides } from "./banner-slides";

const AUTOPLAY_MS = 6500;
const SWIPE_THRESHOLD = 48;

const tagToneClasses: Record<string, string> = {
  gold: "border-[#e6c88f]/35 bg-[#e6c88f]/15 text-[#f3ddba]",
  hot: "border-[#f0a35a]/40 bg-[#f0a35a]/15 text-[#ffd6ad]",
  light: "border-white/20 bg-white/10 text-white/90",
};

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

  const activeSlide = useMemo(
    () => bannerSlides[activeIndex] ?? bannerSlides[0],
    [activeIndex]
  );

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
      id="spotlight"
      aria-labelledby="spotlight-heading"
      className="relative overflow-hidden bg-[#12100e] py-16 sm:py-20 lg:py-24"
    >
      {/* Ambient champagne glow and subtle texture */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-40 top-0 size-[520px] rounded-full bg-[#c99d5e]/10 blur-[130px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-48 bottom-0 size-[560px] rounded-full bg-[#e6c88f]/10 blur-[150px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.045] [background-image:linear-gradient(to_right,#fff_1px,transparent_1px),linear-gradient(to_bottom,#fff_1px,transparent_1px)] [background-size:64px_64px]"
      />

      <div className="relative mx-auto w-full max-w-[1600px] px-5 sm:px-6 md:px-8 lg:px-12 2xl:px-16">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <p className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.2em] text-[#d9b26f]">
              <span
                aria-hidden="true"
                className="h-px w-7 bg-gradient-to-r from-transparent to-[#d9b26f]"
              />
              The Bechedaw Edit
            </p>
            <h2
              id="spotlight-heading"
              className="text-balance mt-3 text-3xl font-extrabold leading-[1.08] tracking-[-0.035em] text-[#fbf6ee] sm:text-4xl lg:text-[2.75rem]"
            >
              Marketplace{" "}
              <span className="bg-gradient-to-r from-[#f5e3bd] via-[#e6c88f] to-[#c99d5e] bg-clip-text text-transparent">
                Spotlight
              </span>
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-white/60 sm:text-base">
              Curated deals, featured sellers, trending finds and a simple way
              to turn your pre-loved items into cash.
            </p>
          </div>

          <div className="hidden items-center gap-3 text-xs font-semibold uppercase tracking-[0.16em] text-white/40 sm:flex">
            <span className="inline-flex size-9 items-center justify-center rounded-full border border-[#e6c88f]/25 bg-[#e6c88f]/10 text-[#e6c88f]">
              <BadgeCheck aria-hidden="true" className="size-4" />
            </span>
            <span>
              Four curated stories
              <span className="mt-0.5 block text-[10px] tracking-[0.2em] text-white/30">
                Hover to pause · Swipe to explore
              </span>
            </span>
          </div>
        </div>

        <div
          role="region"
          aria-roledescription="carousel"
          aria-label="Bechedaw marketplace spotlight banners"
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
          className="mt-8 rounded-[28px] outline-none focus-visible:ring-2 focus-visible:ring-[#e6c88f]/70 focus-visible:ring-offset-4 focus-visible:ring-offset-[#12100e] sm:mt-10"
        >
          <div className="relative overflow-hidden rounded-[28px] border border-[#e6c88f]/20 bg-[#1a1613] shadow-[0_36px_90px_-45px_rgba(0,0,0,0.9)]">
            <div
              className="flex touch-pan-y items-stretch transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform motion-reduce:transition-none"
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
                const SlideIcon = slide.icon;
                return (
                  <article
                    key={slide.id}
                    aria-roledescription="slide"
                    aria-label={`${index + 1} of ${total}: ${slide.eyebrow}`}
                    aria-hidden={!isActive}
                    className="flex w-full min-w-0 shrink-0"
                  >
                    <div className="relative flex h-full w-full min-h-[620px] flex-col justify-center gap-9 overflow-hidden px-6 pb-16 pt-9 sm:min-h-[600px] sm:px-10 sm:pb-16 sm:pt-11 lg:min-h-[540px] lg:grid lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:items-center lg:gap-10 lg:px-14 lg:py-14 xl:gap-14 xl:px-16">
                      {/* Slide-local ambient glow */}
                      <div
                        aria-hidden="true"
                        className={cn(
                          "pointer-events-none absolute inset-0 bg-gradient-to-br",
                          slide.glowClassName
                        )}
                      />
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 opacity-[0.055] [background-image:linear-gradient(to_right,#fff_1px,transparent_1px),linear-gradient(to_bottom,#fff_1px,transparent_1px)] [background-size:42px_42px]"
                      />
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute -right-5 top-4 select-none font-mono text-[7.5rem] font-black leading-none tracking-[-0.08em] text-white/[0.035] sm:text-[10rem] lg:right-6 lg:top-4"
                      >
                        0{index + 1}
                      </span>

                      <div className="relative z-10 max-w-xl">
                        <span className="inline-flex items-center gap-2 rounded-full border border-[#e6c88f]/30 bg-[#e6c88f]/10 px-3.5 py-1.5 text-[11px] font-extrabold uppercase tracking-[0.15em] text-[#f0d9ae]">
                          <SlideIcon
                            aria-hidden="true"
                            className="size-3.5"
                            strokeWidth={2.2}
                          />
                          {slide.eyebrow}
                        </span>

                        <h3 className="text-balance mt-5 text-[2rem] font-extrabold leading-[1.06] tracking-[-0.04em] text-[#fbf7f0] sm:text-4xl lg:text-[2.85rem] xl:text-[3.15rem]">
                          {slide.titleLead}{" "}
                          <span className="bg-gradient-to-r from-[#f5e3bd] via-[#e6c88f] to-[#c99d5e] bg-clip-text text-transparent">
                            {slide.titleHighlight}
                          </span>
                          {slide.titleTail ? ` ${slide.titleTail}` : null}
                        </h3>

                        <p className="mt-4 max-w-lg text-sm leading-relaxed text-white/65 sm:text-[15px] lg:text-base">
                          {slide.description}
                        </p>

                        <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-3">
                          <Button
                            asChild
                            className="h-12 gap-2 rounded-full bg-gradient-to-r from-[#f0d9ae] to-[#d9b26f] px-6 text-sm font-extrabold text-[#1b1510] shadow-[0_14px_34px_-14px_rgba(230,200,143,0.85)] transition-all duration-300 hover:-translate-y-0.5 hover:from-[#f8e8cb] hover:to-[#e6c88f] hover:shadow-[0_18px_38px_-14px_rgba(230,200,143,0.95)]"
                          >
                            <Link href={slide.ctaHref} tabIndex={isActive ? 0 : -1}>
                              {slide.ctaLabel}
                              <ArrowRight
                                aria-hidden="true"
                                className="size-4 transition-transform duration-300 group-hover/button:translate-x-0.5"
                                strokeWidth={2.4}
                              />
                            </Link>
                          </Button>
                          <span className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-white/40">
                            <BadgeCheck
                              aria-hidden="true"
                              className="size-4 text-[#d9b26f]"
                            />
                            {slide.trustNote}
                          </span>
                        </div>

                        <div className="mt-6 flex flex-wrap gap-2">
                          {slide.chips.map((chip) => (
                            <span
                              key={chip}
                              className="rounded-full border border-white/10 bg-white/[0.045] px-3 py-1.5 text-[11px] font-semibold text-white/60"
                            >
                              {chip}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="relative z-10 mx-auto w-full max-w-[410px] px-3 pb-5 pt-2 sm:max-w-[450px] sm:px-5 lg:max-w-[460px] lg:px-0 lg:pb-0 lg:pt-0">
                        {/* Gold halo behind product card */}
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-x-8 bottom-8 top-2 rounded-[32px] border border-[#e6c88f]/15 bg-gradient-to-br from-[#e6c88f]/10 via-transparent to-transparent"
                        />

                        <div className="relative">
                          <div className="group relative aspect-[5/4] overflow-hidden rounded-[24px] border border-white/10 bg-[#0f0d0b] shadow-[0_30px_60px_-24px_rgba(0,0,0,0.85)]">
                            <Image
                              src={slide.mainProduct.src}
                              alt={slide.mainProduct.alt}
                              fill
                              priority={index === 0}
                              sizes="(min-width: 1024px) 42vw, (min-width: 640px) 450px, 90vw"
                              className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                            />
                            <div
                              aria-hidden="true"
                              className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/5 to-black/20"
                            />

                            <span
                              className={cn(
                                "absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.12em] backdrop-blur-md",
                                tagToneClasses[slide.productTagTone]
                              )}
                            >
                              <span className="size-1.5 rounded-full bg-current" />
                              {slide.productTag}
                            </span>

                            <div className="absolute bottom-4 right-4 flex w-[50%] flex-col gap-1 rounded-2xl border border-white/10 bg-[#120f0d]/80 px-3.5 py-2.5 backdrop-blur-md sm:w-[52%] sm:px-4 sm:py-3">
                              <p className="line-clamp-2 text-xs font-bold leading-snug text-white sm:text-sm">
                                {slide.mainProduct.name}
                              </p>
                              <p className="text-[10px] font-medium leading-tight text-white/50">
                                Verified listing · Bechedaw.com
                              </p>
                              <p className="mt-0.5 font-mono text-xs font-bold text-[#f0d9ae] sm:text-sm">
                                {slide.mainProduct.price}
                              </p>
                            </div>
                          </div>

                          {/* Floating callout */}
                          <div className="absolute -right-1 -top-4 flex items-center gap-2.5 rounded-2xl border border-[#e6c88f]/25 bg-[#171310]/90 px-3.5 py-2.5 shadow-[0_16px_32px_-16px_rgba(0,0,0,0.9)] backdrop-blur-xl sm:-right-4 sm:px-4">
                            <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-[#e6c88f]/15 text-[#e6c88f]">
                              <BadgeCheck
                                aria-hidden="true"
                                className="size-4"
                                strokeWidth={2.2}
                              />
                            </span>
                            <span>
                              <span className="block text-[11px] font-bold text-[#f6ead6]">
                                {slide.callout.title}
                              </span>
                              <span className="block text-[10px] text-white/45">
                                {slide.callout.subtitle}
                              </span>
                            </span>
                          </div>

                          {/* Floating secondary product card */}
                          <div className="absolute -bottom-7 -left-1 flex w-36 items-center gap-2.5 rounded-2xl border border-[#e6c88f]/20 bg-[#171310]/95 p-2.5 shadow-[0_22px_44px_-18px_rgba(0,0,0,0.95)] backdrop-blur-xl sm:-left-5 sm:w-44 lg:w-48">
                            <div className="relative size-14 shrink-0 overflow-hidden rounded-xl bg-[#241d18] sm:size-16">
                              <Image
                                src={slide.floatingProduct.src}
                                alt={slide.floatingProduct.alt}
                                fill
                                priority={index === 0}
                                sizes="64px"
                                className="object-cover"
                              />
                            </div>
                            <div className="min-w-0">
                              <p className="text-[9px] font-extrabold uppercase tracking-[0.12em] text-[#d9b26f]">
                                {slide.floatingProduct.label}
                              </p>
                              <p className="mt-0.5 line-clamp-2 text-[11px] font-bold leading-snug text-white/90">
                                {slide.floatingProduct.name}
                              </p>
                              <p className="mt-1 font-mono text-[11px] font-bold text-[#f0d9ae]">
                                {slide.floatingProduct.price}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>

            {/* Desktop side arrows */}
            <button
              type="button"
              onClick={goPrev}
              aria-label="Previous banner"
              className="absolute left-4 top-1/2 hidden size-11 -translate-y-1/2 place-items-center rounded-full border border-[#e6c88f]/25 bg-[#14110f]/75 text-[#f0d9ae] backdrop-blur-md transition-all duration-300 hover:border-[#e6c88f]/60 hover:bg-[#e6c88f] hover:text-[#1b1510] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e6c88f] lg:grid"
            >
              <ChevronLeft aria-hidden="true" className="size-5" />
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="Next banner"
              className="absolute right-4 top-1/2 hidden size-11 -translate-y-1/2 place-items-center rounded-full border border-[#e6c88f]/25 bg-[#14110f]/75 text-[#f0d9ae] backdrop-blur-md transition-all duration-300 hover:border-[#e6c88f]/60 hover:bg-[#e6c88f] hover:text-[#1b1510] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e6c88f] lg:grid"
            >
              <ChevronRight aria-hidden="true" className="size-5" />
            </button>
          </div>

          {/* Controls: counter, pagination dots, progress, pause/resume, mobile arrows */}
          <div className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <p
                className="font-mono text-xs font-bold tracking-[0.18em] text-white/35"
                aria-label={`Banner ${activeIndex + 1} of ${total}`}
              >
                <span className="text-[#e6c88f]">
                  {String(activeIndex + 1).padStart(2, "0")}
                </span>
                <span className="mx-1 text-white/20">/</span>
                {String(total).padStart(2, "0")}
              </p>
              <span aria-hidden="true" className="h-4 w-px bg-white/10" />
              <div className="flex items-center gap-2">
                {bannerSlides.map((slide, index) => {
                  const isActive = index === activeIndex;
                  return (
                    <button
                      key={slide.id}
                      type="button"
                      onClick={() => goTo(index)}
                      aria-label={`Go to banner ${index + 1}: ${slide.eyebrow}`}
                      aria-current={isActive ? "true" : undefined}
                      className={cn(
                        "h-2 rounded-full transition-all duration-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e6c88f]/70 focus-visible:ring-offset-2 focus-visible:ring-offset-[#12100e]",
                        isActive
                          ? "w-8 bg-gradient-to-r from-[#f0d9ae] to-[#c99d5e]"
                          : "w-2 bg-white/20 hover:bg-white/45"
                      )}
                    />
                  );
                })}
              </div>
              <span className="hidden text-[11px] font-medium text-white/35 md:inline">
                {activeSlide.eyebrow}
              </span>
            </div>

            <div className="flex items-center justify-between gap-2.5 sm:justify-end">
              <div
                aria-hidden="true"
                className="relative mr-1 hidden h-1 w-24 overflow-hidden rounded-full bg-white/10 sm:block"
              >
                {!isPaused ? (
                  <span
                    key={activeIndex}
                    className="banner-progress absolute inset-0 rounded-full bg-gradient-to-r from-[#c99d5e] to-[#f3ddba]"
                    style={{ animationDuration: `${AUTOPLAY_MS}ms` }}
                  />
                ) : null}
              </div>

              <button
                type="button"
                onClick={() => setUserPaused((value) => !value)}
                disabled={reducedMotion}
                aria-pressed={userPaused}
                aria-label={
                  reducedMotion
                    ? "Auto-slide disabled for reduced motion"
                    : userPaused
                      ? "Resume automatic banner sliding"
                      : "Pause automatic banner sliding"
                }
                className="inline-flex h-10 items-center gap-2 rounded-full border border-white/12 bg-white/[0.045] px-4 text-[11px] font-bold uppercase tracking-[0.12em] text-white/70 transition-colors duration-300 hover:border-[#e6c88f]/40 hover:bg-[#e6c88f]/10 hover:text-[#f3ddba] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e6c88f]/70 disabled:cursor-not-allowed disabled:opacity-45"
              >
                {userPaused || reducedMotion ? (
                  <Play aria-hidden="true" className="size-3.5" />
                ) : (
                  <Pause aria-hidden="true" className="size-3.5" />
                )}
                <span className="hidden sm:inline">
                  {reducedMotion ? "Auto off" : userPaused ? "Resume" : "Pause"}
                </span>
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={goPrev}
                  aria-label="Previous banner"
                  className="grid size-10 place-items-center rounded-full border border-[#e6c88f]/25 bg-[#1c1714] text-[#f0d9ae] transition-all duration-300 hover:border-[#e6c88f]/60 hover:bg-[#e6c88f] hover:text-[#1b1510] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e6c88f]/70"
                >
                  <ChevronLeft aria-hidden="true" className="size-4" />
                </button>
                <button
                  type="button"
                  onClick={goNext}
                  aria-label="Next banner"
                  className="grid size-10 place-items-center rounded-full border border-[#e6c88f]/25 bg-[#1c1714] text-[#f0d9ae] transition-all duration-300 hover:border-[#e6c88f]/60 hover:bg-[#e6c88f] hover:text-[#1b1510] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e6c88f]/70"
                >
                  <ChevronRight aria-hidden="true" className="size-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
