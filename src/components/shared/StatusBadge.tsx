import { cn } from "@/lib/utils";

type StatusTone = "green" | "amber" | "red" | "blue" | "gray";

const toneClasses: Record<StatusTone, string> = {
  green: "border-emerald-200 bg-emerald-50 text-emerald-700",
  amber: "border-amber-200 bg-amber-50 text-amber-800",
  red: "border-red-200 bg-red-50 text-red-700",
  blue: "border-sky-200 bg-sky-50 text-sky-700",
  gray: "border-brand-border bg-secondary text-muted-foreground",
};

const statusToneMap: Record<string, StatusTone> = {
  approved: "green",
  active: "green",
  paid: "green",
  delivered: "green",
  confirmed: "blue",
  shipped: "blue",
  pending: "amber",
  unpaid: "amber",
  rejected: "red",
  failed: "red",
  cancelled: "red",
  banned: "red",
  refunded: "gray",
  sold: "gray",
};

const labelMap: Record<string, string> = {
  "like-new": "Like New",
};

export default function StatusBadge({
  status,
  label,
  className,
}: {
  status: string;
  label?: string;
  className?: string;
}) {
  const key = status.toLowerCase();
  const tone = statusToneMap[key] ?? "gray";
  const text = label ?? labelMap[key] ?? key.replace(/-/g, " ");

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-[0.7rem] font-bold capitalize tracking-[0.02em]",
        toneClasses[tone],
        className
      )}
    >
      {text}
    </span>
  );
}
