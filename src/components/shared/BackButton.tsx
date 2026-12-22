"use client";

import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type BackButtonProps = {
  fallbackHref?: string;
  label?: string;
  className?: string;
};

/**
 * Goes back to the previous page when history exists,
 * otherwise navigates to `fallbackHref` (default: Home).
 */
export default function BackButton({
  fallbackHref = "/",
  label = "Back",
  className,
}: BackButtonProps) {
  const router = useRouter();

  function handleBack() {
    if (typeof window !== "undefined" && window.history.length > 1) {
      router.back();
    } else {
      router.push(fallbackHref);
    }
  }

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      onClick={handleBack}
      className={cn(
        "h-9 gap-1.5 rounded-full border-brand-border bg-white/90 px-4 text-xs font-bold text-brand-brown-dark shadow-xs hover:border-brand-brown/40 hover:bg-white",
        className
      )}
    >
      <ArrowLeft aria-hidden="true" className="size-3.5" strokeWidth={2.4} />
      {label}
    </Button>
  );
}
