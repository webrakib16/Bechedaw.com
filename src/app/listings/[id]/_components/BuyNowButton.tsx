"use client";

import { ShoppingBag } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

export default function BuyNowButton({ title }: { title: string }) {
  return (
    <Button
      type="button"
      onClick={() =>
        toast.info(
          `Secure checkout for "${title}" will be available once payments and the backend are connected.`
        )
      }
      className="h-14 w-full gap-2.5 rounded-xl bg-brand-brown-dark px-6 text-[1.05rem] font-bold text-white shadow-[0_18px_32px_-18px_var(--brand-brown-dark)] hover:bg-[#5c2c06] focus-visible:border-brand-orange focus-visible:ring-brand-orange/30"
    >
      <ShoppingBag aria-hidden="true" className="size-5" strokeWidth={2.2} />
      Buy Now
    </Button>
  );
}
