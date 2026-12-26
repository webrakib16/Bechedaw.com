"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import {
  ChevronLeft,
  ChevronRight,
  Expand,
  ImageOff,
  Play,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

type MediaItem =
  | { type: "image"; src: string }
  | { type: "video"; src: string };

export default function ListingGallery({
  images,
  videoUrl,
  title,
}: {
  images: string[];
  videoUrl?: string;
  title: string;
}) {
  const mediaItems: MediaItem[] = [
    ...images
      .map((src) => src?.trim())
      .filter((src): src is string => Boolean(src))
      .map((src) => ({ type: "image" as const, src })),
    ...(videoUrl?.trim() ? [{ type: "video" as const, src: videoUrl.trim() }] : []),
  ];

  const [activeIndex, setActiveIndex] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const [zoomOrigin, setZoomOrigin] = useState({ x: 50, y: 50 });
  const [fullscreenOpen, setFullscreenOpen] = useState(false);
  const [failedSrc, setFailedSrc] = useState<Record<string, boolean>>({});

  const safeIndex = Math.min(activeIndex, Math.max(0, mediaItems.length - 1));
  const current = mediaItems[safeIndex];
  const currentFailed =
    current?.type === "image" && Boolean(failedSrc[current.src]);

  function markFailed(src: string) {
    setFailedSrc((prev) => (prev[src] ? prev : { ...prev, [src]: true }));
  }

  function goPrev() {
    setZoomed(false);
    setActiveIndex((prev) =>
      prev === 0 ? Math.max(0, mediaItems.length - 1) : prev - 1
    );
  }

  function goNext() {
    setZoomed(false);
    setActiveIndex((prev) =>
      prev >= mediaItems.length - 1 ? 0 : prev + 1
    );
  }

  useEffect(() => {
    if (!fullscreenOpen || mediaItems.length <= 1) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "ArrowLeft") {
        setZoomed(false);
        setActiveIndex((prev) =>
          prev === 0 ? mediaItems.length - 1 : prev - 1
        );
      } else if (e.key === "ArrowRight") {
        setZoomed(false);
        setActiveIndex((prev) =>
          prev === mediaItems.length - 1 ? 0 : prev + 1
        );
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [fullscreenOpen, mediaItems.length]);

  if (mediaItems.length === 0) {
    return (
      <div className="grid aspect-[4/3] w-full place-items-center rounded-2xl border border-brand-border/80 bg-white text-muted-foreground">
        <div className="text-center">
          <ImageOff
            aria-hidden="true"
            className="mx-auto size-8"
            strokeWidth={1.6}
          />
          <p className="mt-2 text-sm">No photos available</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-w-0">
      <div
        className="group relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-brand-border/80 bg-secondary/50"
        onMouseMove={(e) => {
          if (!zoomed || current.type !== "image" || currentFailed) return;
          const rect = e.currentTarget.getBoundingClientRect();
          const x = ((e.clientX - rect.left) / rect.width) * 100;
          const y = ((e.clientY - rect.top) / rect.height) * 100;
          setZoomOrigin({
            x: Math.max(0, Math.min(100, x)),
            y: Math.max(0, Math.min(100, y)),
          });
        }}
        onMouseLeave={() => setZoomed(false)}
      >
        {current.type === "video" ? (
          <video
            src={current.src}
            controls
            playsInline
            className="size-full bg-black object-contain"
            aria-label={`${title} product video`}
          />
        ) : currentFailed ? (
          <div className="grid size-full place-items-center bg-secondary/60 px-6 text-center text-muted-foreground">
            <div>
              <ImageOff
                aria-hidden="true"
                className="mx-auto size-9"
                strokeWidth={1.5}
              />
              <p className="mt-2 text-sm font-semibold text-foreground/80">
                Photo unavailable
              </p>
              <p className="mt-1 text-xs">
                This image could not be loaded. Try another photo from the
                gallery.
              </p>
            </div>
          </div>
        ) : (
          <Image
            key={current.src}
            src={current.src}
            alt={`${title} — photo ${safeIndex + 1}`}
            fill
            priority={safeIndex === 0}
            sizes="(min-width: 1024px) 52vw, 100vw"
            draggable={false}
            onError={() => markFailed(current.src)}
            onClick={() => setZoomed((z) => !z)}
            style={
              zoomed
                ? { transformOrigin: `${zoomOrigin.x}% ${zoomOrigin.y}%` }
                : undefined
            }
            className={cn(
              "object-contain p-1 transition-transform duration-200 select-none",
              zoomed ? "scale-[1.75] cursor-zoom-out" : "cursor-zoom-in"
            )}
          />
        )}

        {current.type === "image" && !currentFailed ? (
          <div className="absolute right-3 top-3 flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setZoomed((z) => !z)}
              aria-label={zoomed ? "Zoom out" : "Zoom in"}
              aria-pressed={zoomed}
              className="grid size-9 cursor-pointer place-items-center rounded-full bg-[#241b16]/75 text-white backdrop-blur-sm transition-colors hover:bg-[#241b16] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange"
            >
              {zoomed ? (
                <ZoomOut className="size-4" />
              ) : (
                <ZoomIn className="size-4" />
              )}
            </button>
            <button
              type="button"
              onClick={() => {
                setZoomed(false);
                setFullscreenOpen(true);
              }}
              aria-label="Open fullscreen viewer"
              className="grid size-9 cursor-pointer place-items-center rounded-full bg-[#241b16]/75 text-white backdrop-blur-sm transition-colors hover:bg-[#241b16] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange"
            >
              <Expand className="size-4" />
            </button>
          </div>
        ) : null}

        {mediaItems.length > 1 ? (
          <>
            <button
              type="button"
              onClick={goPrev}
              aria-label="Previous photo"
              className="absolute left-3 top-1/2 grid size-9 -translate-y-1/2 cursor-pointer place-items-center rounded-full bg-white/90 text-foreground shadow-sm backdrop-blur-sm transition-opacity hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100"
            >
              <ChevronLeft className="size-5" />
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="Next photo"
              className="absolute right-3 top-1/2 grid size-9 -translate-y-1/2 cursor-pointer place-items-center rounded-full bg-white/90 text-foreground shadow-sm backdrop-blur-sm transition-opacity hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100"
            >
              <ChevronRight className="size-5" />
            </button>
            <span
              aria-live="polite"
              className="absolute bottom-3 right-3 rounded-full bg-[#241b16]/75 px-3 py-1 text-xs font-bold text-white backdrop-blur-sm"
            >
              {safeIndex + 1} / {mediaItems.length}
            </span>
          </>
        ) : null}
      </div>

      {mediaItems.length > 1 ? (
        <div
          role="group"
          aria-label="Product photos"
          className="mt-3 flex max-w-full snap-x gap-2.5 overflow-x-auto pb-2"
        >
          {mediaItems.map((item, index) => {
            const isActive = index === safeIndex;
            const thumbFailed =
              item.type === "image" && Boolean(failedSrc[item.src]);
            return (
              <button
                key={`${item.type}-${item.src}-${index}`}
                type="button"
                onClick={() => {
                  setZoomed(false);
                  setActiveIndex(index);
                }}
                aria-label={
                  item.type === "video"
                    ? "Show product video"
                    : `Show photo ${index + 1}`
                }
                aria-pressed={isActive}
                className={cn(
                  "relative size-20 shrink-0 cursor-pointer snap-start overflow-hidden rounded-xl border-2 bg-secondary transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange focus-visible:ring-offset-2",
                  isActive
                    ? "border-brand-orange ring-1 ring-brand-orange/40"
                    : "border-transparent hover:border-brand-border"
                )}
              >
                {item.type === "video" ? (
                  <div className="grid size-full place-items-center bg-[#241b16] text-white">
                    <Play className="size-5 fill-white" />
                  </div>
                ) : thumbFailed ? (
                  <div className="grid size-full place-items-center bg-secondary/70 text-muted-foreground">
                    <ImageOff aria-hidden="true" className="size-5" />
                  </div>
                ) : (
                  <Image
                    src={item.src}
                    alt=""
                    fill
                    sizes="80px"
                    draggable={false}
                    onError={() => markFailed(item.src)}
                    className="object-cover"
                  />
                )}
                <span className="sr-only">
                  {isActive ? "Currently selected" : "Select to view"}
                </span>
              </button>
            );
          })}
        </div>
      ) : null}

      <Dialog open={fullscreenOpen} onOpenChange={setFullscreenOpen}>
        <DialogContent className="max-w-5xl border-brand-border bg-[#14100d] p-3 text-white sm:p-4">
          <DialogTitle className="sr-only">
            {title} — Fullscreen gallery
          </DialogTitle>
          <div className="relative flex aspect-[16/10] w-full items-center justify-center overflow-hidden rounded-xl bg-black">
            {current.type === "video" ? (
              <video
                src={current.src}
                controls
                autoPlay
                className="size-full object-contain"
              />
            ) : currentFailed ? (
              <div className="px-6 text-center text-white/70">
                <ImageOff
                  aria-hidden="true"
                  className="mx-auto size-10"
                  strokeWidth={1.5}
                />
                <p className="mt-2 text-sm font-semibold">
                  Photo unavailable
                </p>
              </div>
            ) : (
              <Image
                src={current.src}
                alt={`${title} — photo ${safeIndex + 1}`}
                fill
                sizes="95vw"
                onError={() => markFailed(current.src)}
                className="object-contain"
              />
            )}

            {mediaItems.length > 1 ? (
              <>
                <button
                  type="button"
                  onClick={goPrev}
                  aria-label="Previous photo"
                  className="absolute left-3 top-1/2 grid size-10 -translate-y-1/2 cursor-pointer place-items-center rounded-full bg-white/15 text-white backdrop-blur-sm transition-colors hover:bg-white/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange"
                >
                  <ChevronLeft className="size-6" />
                </button>
                <button
                  type="button"
                  onClick={goNext}
                  aria-label="Next photo"
                  className="absolute right-3 top-1/2 grid size-10 -translate-y-1/2 cursor-pointer place-items-center rounded-full bg-white/15 text-white backdrop-blur-sm transition-colors hover:bg-white/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange"
                >
                  <ChevronRight className="size-6" />
                </button>
                <span className="absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-black/60 px-3 py-1 text-xs font-bold text-white">
                  {safeIndex + 1} / {mediaItems.length}
                </span>
              </>
            ) : null}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
