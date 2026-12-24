"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import {
  ChevronLeft,
  ChevronRight,
  Expand,
  ImageIcon,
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
    ...images.map((src) => ({ type: "image" as const, src })),
    ...(videoUrl?.trim() ? [{ type: "video" as const, src: videoUrl.trim() }] : []),
  ];

  const [activeIndex, setActiveIndex] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const [zoomOrigin, setZoomOrigin] = useState({ x: 50, y: 50 });
  const [fullscreenOpen, setFullscreenOpen] = useState(false);

  const safeIndex = Math.min(activeIndex, Math.max(0, mediaItems.length - 1));
  const current = mediaItems[safeIndex];

  function goPrev() {
    setZoomed(false);
    setActiveIndex((prev) => (prev === 0 ? mediaItems.length - 1 : prev - 1));
  }

  function goNext() {
    setZoomed(false);
    setActiveIndex((prev) => (prev === mediaItems.length - 1 ? 0 : prev + 1));
  }

  useEffect(() => {
    if (!fullscreenOpen || mediaItems.length <= 1) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "ArrowLeft") {
        setActiveIndex((prev) => (prev === 0 ? mediaItems.length - 1 : prev - 1));
      } else if (e.key === "ArrowRight") {
        setActiveIndex((prev) => (prev === mediaItems.length - 1 ? 0 : prev + 1));
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [fullscreenOpen, mediaItems.length]);

  if (mediaItems.length === 0) {
    return (
      <div className="grid aspect-[4/3] place-items-center rounded-2xl border border-brand-border/80 bg-white text-muted-foreground">
        <div className="text-center">
          <ImageIcon aria-hidden="true" className="mx-auto size-8" strokeWidth={1.6} />
          <p className="mt-2 text-sm">No photos available</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div
        className="group relative aspect-[4/3] overflow-hidden rounded-2xl border border-brand-border/80 bg-white"
        onMouseMove={(e) => {
          if (!zoomed || current.type !== "image") return;
          const rect = e.currentTarget.getBoundingClientRect();
          const x = ((e.clientX - rect.left) / rect.width) * 100;
          const y = ((e.clientY - rect.top) / rect.height) * 100;
          setZoomOrigin({ x: Math.max(0, Math.min(100, x)), y: Math.max(0, Math.min(100, y)) });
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
        ) : (
          <Image
            src={current.src}
            alt={`${title} — photo ${safeIndex + 1}`}
            fill
            priority
            sizes="(min-width: 1024px) 52vw, 100vw"
            onClick={() => setZoomed((z) => !z)}
            style={
              zoomed
                ? { transformOrigin: `${zoomOrigin.x}% ${zoomOrigin.y}%` }
                : undefined
            }
            className={cn(
              "object-contain p-1 transition-transform duration-200",
              zoomed ? "scale-175 cursor-zoom-out" : "cursor-zoom-in"
            )}
          />
        )}

        {/* Controls overlay */}
        {current.type === "image" ? (
          <div className="absolute right-3 top-3 flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setZoomed((z) => !z)}
              aria-label={zoomed ? "Zoom out" : "Zoom in"}
              className="grid size-9 cursor-pointer place-items-center rounded-full bg-[#241b16]/70 text-white backdrop-blur-sm transition-colors hover:bg-[#241b16]"
            >
              {zoomed ? <ZoomOut className="size-4" /> : <ZoomIn className="size-4" />}
            </button>
            <button
              type="button"
              onClick={() => {
                setZoomed(false);
                setFullscreenOpen(true);
              }}
              aria-label="Open fullscreen viewer"
              className="grid size-9 cursor-pointer place-items-center rounded-full bg-[#241b16]/70 text-white backdrop-blur-sm transition-colors hover:bg-[#241b16]"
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
              aria-label="Previous media"
              className="absolute left-3 top-1/2 grid size-9 -translate-y-1/2 cursor-pointer place-items-center rounded-full bg-white/90 text-foreground shadow-sm backdrop-blur-sm transition-opacity hover:bg-white sm:opacity-0 sm:group-hover:opacity-100"
            >
              <ChevronLeft className="size-5" />
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="Next media"
              className="absolute right-3 top-1/2 grid size-9 -translate-y-1/2 cursor-pointer place-items-center rounded-full bg-white/90 text-foreground shadow-sm backdrop-blur-sm transition-opacity hover:bg-white sm:opacity-0 sm:group-hover:opacity-100"
            >
              <ChevronRight className="size-5" />
            </button>
            <span className="absolute bottom-3 right-3 rounded-full bg-[#241b16]/70 px-3 py-1 text-xs font-bold text-white backdrop-blur-sm">
              {safeIndex + 1} / {mediaItems.length}
            </span>
          </>
        ) : null}
      </div>

      {mediaItems.length > 1 ? (
        <div className="mt-3 flex gap-2.5 overflow-x-auto pb-1">
          {mediaItems.map((item, index) => (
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
              aria-pressed={index === safeIndex}
              className={cn(
                "relative size-20 shrink-0 cursor-pointer overflow-hidden rounded-xl border-2 bg-secondary transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange",
                index === safeIndex
                  ? "border-brand-orange"
                  : "border-transparent hover:border-brand-border"
              )}
            >
              {item.type === "video" ? (
                <div className="grid size-full place-items-center bg-[#241b16] text-white">
                  <Play className="size-5 fill-white" />
                </div>
              ) : (
                <Image
                  src={item.src}
                  alt=""
                  fill
                  sizes="80px"
                  className="object-cover"
                />
              )}
            </button>
          ))}
        </div>
      ) : null}

      <Dialog open={fullscreenOpen} onOpenChange={setFullscreenOpen}>
        <DialogContent className="max-w-5xl border-brand-border bg-[#14100d] p-3 text-white sm:p-4">
          <DialogTitle className="sr-only">{title} — Fullscreen gallery</DialogTitle>
          <div className="relative flex aspect-[16/10] w-full items-center justify-center overflow-hidden rounded-xl bg-black">
            {current.type === "video" ? (
              <video
                src={current.src}
                controls
                autoPlay
                className="size-full object-contain"
              />
            ) : (
              <Image
                src={current.src}
                alt={`${title} — photo ${safeIndex + 1}`}
                fill
                sizes="95vw"
                className="object-contain"
              />
            )}

            {mediaItems.length > 1 ? (
              <>
                <button
                  type="button"
                  onClick={goPrev}
                  aria-label="Previous image"
                  className="absolute left-3 top-1/2 grid size-10 -translate-y-1/2 cursor-pointer place-items-center rounded-full bg-white/15 text-white backdrop-blur-sm transition-colors hover:bg-white/30"
                >
                  <ChevronLeft className="size-6" />
                </button>
                <button
                  type="button"
                  onClick={goNext}
                  aria-label="Next image"
                  className="absolute right-3 top-1/2 grid size-10 -translate-y-1/2 cursor-pointer place-items-center rounded-full bg-white/15 text-white backdrop-blur-sm transition-colors hover:bg-white/30"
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
