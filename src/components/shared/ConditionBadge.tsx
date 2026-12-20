import type { ListingCondition } from "@/types";
import { cn } from "@/lib/utils";

const conditionStyles: Record<ListingCondition, string> = {
  new: "border-emerald-200 bg-emerald-50 text-emerald-700",
  "like-new": "border-brand-orange/30 bg-[#fff3e2] text-brand-brown-dark",
  used: "border-brand-border bg-secondary text-brand-brown-dark",
  refurbished: "border-sky-200 bg-sky-50 text-sky-700",
};

export const conditionLabels: Record<ListingCondition, string> = {
  new: "New",
  "like-new": "Like New",
  used: "Used",
  refurbished: "Refurbished",
};

export default function ConditionBadge({
  condition,
  className,
}: {
  condition: ListingCondition;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-1 text-[0.68rem] font-bold uppercase tracking-[0.07em]",
        conditionStyles[condition],
        className
      )}
    >
      {conditionLabels[condition]}
    </span>
  );
}
