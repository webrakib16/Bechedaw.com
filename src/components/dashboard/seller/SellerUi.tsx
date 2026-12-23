import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { AlertTriangle, ImageIcon, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/** Safe CSS url() wrapper for dynamic remote/local images. */
export function toCssUrl(src: string) {
  return `url("${src.replace(/\\/g, "\\\\").replace(/"/g, '\\"')}")`;
}

export function SellerThumb({
  src,
  alt,
  className,
  icon: Icon = ImageIcon,
}: {
  src?: string | null;
  alt: string;
  className?: string;
  icon?: LucideIcon;
}) {
  if (src) {
    return (
      <span
        role="img"
        aria-label={alt}
        className={cn(
          "block shrink-0 rounded-xl bg-secondary bg-cover bg-center",
          className
        )}
        style={{ backgroundImage: toCssUrl(src) }}
      />
    );
  }

  return (
    <span
      aria-hidden="true"
      className={cn(
        "grid shrink-0 place-items-center rounded-xl bg-secondary text-brand-brown-dark/70",
        className
      )}
    >
      <Icon className="size-4" />
    </span>
  );
}

export function SellerAvatar({
  src,
  name,
  className,
}: {
  src?: string | null;
  name?: string | null;
  className?: string;
}) {
  const initials =
    (name ?? "")
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? "")
      .join("") || "S";

  if (src) {
    return (
      <span
        role="img"
        aria-label={name ? `${name} avatar` : "Seller avatar"}
        className={cn(
          "block shrink-0 rounded-full bg-secondary bg-cover bg-center ring-2 ring-brand-orange/35",
          className
        )}
        style={{ backgroundImage: toCssUrl(src) }}
      />
    );
  }

  return (
    <span
      aria-hidden="true"
      className={cn(
        "grid shrink-0 place-items-center rounded-full bg-[#f4e3cd] text-xs font-extrabold text-brand-brown-dark ring-2 ring-brand-orange/35",
        className
      )}
    >
      {initials}
    </span>
  );
}

export type SellerStatTone = "amber" | "green" | "blue" | "red" | "gray";

const statToneStyles: Record<SellerStatTone, string> = {
  amber: "bg-[#fdf0df] text-brand-brown-dark",
  green: "bg-emerald-50 text-emerald-700",
  blue: "bg-sky-50 text-sky-700",
  red: "bg-red-50 text-red-600",
  gray: "bg-secondary text-brand-brown-dark",
};

export function SellerStatCard({
  label,
  value,
  icon: Icon,
  tone = "amber",
  hint,
}: {
  label: string;
  value: string | number;
  icon: LucideIcon;
  tone?: SellerStatTone;
  hint?: string;
}) {
  return (
    <div className="rounded-2xl border border-brand-border/80 bg-white p-4 shadow-[0_14px_30px_-26px_rgba(111,53,7,0.42)]">
      <div className="flex items-start gap-2.5">
        <span
          className={cn(
            "grid size-8 shrink-0 place-items-center rounded-xl",
            statToneStyles[tone]
          )}
        >
          <Icon aria-hidden="true" className="size-4" strokeWidth={2.2} />
        </span>
        <p className="pt-0.5 text-[0.68rem] font-extrabold uppercase leading-tight tracking-[0.06em] text-muted-foreground">
          {label}
        </p>
      </div>
      <p className="mt-3 font-sans text-[1.35rem] font-extrabold leading-none tracking-[-0.03em] text-foreground">
        {value}
      </p>
      {hint ? (
        <p className="mt-1.5 truncate text-[11px] font-semibold text-muted-foreground">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

type SellerTone = "green" | "amber" | "red" | "blue" | "gray";

const statusToneStyles: Record<
  SellerTone,
  { pill: string; dot: string }
> = {
  green: {
    pill: "border-emerald-200 bg-emerald-50 text-emerald-700",
    dot: "bg-emerald-500",
  },
  amber: {
    pill: "border-amber-200 bg-amber-50 text-amber-800",
    dot: "bg-amber-500",
  },
  red: {
    pill: "border-red-200 bg-red-50 text-red-700",
    dot: "bg-red-500",
  },
  blue: {
    pill: "border-sky-200 bg-sky-50 text-sky-700",
    dot: "bg-sky-500",
  },
  gray: {
    pill: "border-brand-border bg-secondary text-brand-brown-dark",
    dot: "bg-muted-foreground/60",
  },
};

const statusToneMap: Record<string, SellerTone> = {
  approved: "green",
  active: "green",
  new: "green",
  paid: "green",
  completed: "green",
  delivered: "green",
  confirmed: "blue",
  shipped: "blue",
  processing: "blue",
  refurbished: "blue",
  "like-new": "amber",
  pending: "amber",
  unpaid: "amber",
  rejected: "red",
  failed: "red",
  cancelled: "red",
  banned: "red",
  used: "gray",
  refunded: "gray",
  sold: "gray",
};

const statusLabelMap: Record<string, string> = {
  approved: "Active",
  active: "Active",
  "like-new": "Like New",
  completed: "Paid",
};

export function SellerStatusBadge({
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
  const styles = statusToneStyles[tone];
  const text = label ?? statusLabelMap[key] ?? key.replace(/-/g, " ");

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-[0.68rem] font-bold capitalize leading-none tracking-[0.01em]",
        styles.pill,
        className
      )}
    >
      <span
        aria-hidden="true"
        className={cn("size-1.5 shrink-0 rounded-full", styles.dot)}
      />
      {text}
    </span>
  );
}

export function SellerPanelHeader({
  icon: Icon,
  title,
  subtitle,
  action,
}: {
  icon?: LucideIcon;
  title: ReactNode;
  subtitle?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div className="flex min-w-0 items-start gap-3">
        {Icon ? (
          <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-[#fdf0df] text-brand-brown-dark">
            <Icon aria-hidden="true" className="size-4.5" strokeWidth={2.1} />
          </span>
        ) : null}
        <div className="min-w-0">
          <h2 className="text-base font-extrabold tracking-[-0.02em] text-foreground sm:text-[1.05rem]">
            {title}
          </h2>
          {subtitle ? (
            <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
              {subtitle}
            </p>
          ) : null}
        </div>
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}

export const sellerPanelClass =
  "rounded-2xl border border-brand-border/80 bg-white shadow-[0_16px_36px_-30px_rgba(111,53,7,0.45)]";

export const sellerViewAllLinkClass =
  "inline-flex items-center gap-1 text-xs font-extrabold text-brand-brown-dark transition-colors hover:text-brand-orange";

export const sellerInputClass =
  "h-11 w-full rounded-xl border border-brand-border bg-white px-3.5 text-sm font-medium text-foreground placeholder:text-muted-foreground/70 transition-colors focus-visible:border-brand-brown focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange/20";

export const sellerTextareaClass =
  "w-full rounded-xl border border-brand-border bg-white px-3.5 py-2.5 text-sm font-medium leading-relaxed text-foreground placeholder:text-muted-foreground/70 transition-colors focus-visible:border-brand-brown focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange/20";

export const sellerSelectClass =
  "h-11 w-full cursor-pointer rounded-xl border border-brand-border bg-white px-3.5 text-sm font-semibold text-foreground transition-colors focus-visible:border-brand-brown focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange/20";

export function SellerFieldError({
  id,
  children,
}: {
  id: string;
  children?: ReactNode;
}) {
  if (!children) return null;
  return (
    <p id={id} role="alert" className="mt-1.5 text-xs font-semibold text-red-600">
      {children}
    </p>
  );
}

export function SellerErrorState({
  title = "Could not load this page",
  message,
  onRetry,
}: {
  title?: string;
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-red-200 bg-[#fff8f5] px-5 py-12 text-center"
    >
      <span className="grid size-12 place-items-center rounded-2xl bg-red-50 text-red-600">
        <AlertTriangle aria-hidden="true" className="size-5" strokeWidth={2.1} />
      </span>
      <p className="mt-4 text-base font-extrabold tracking-[-0.01em] text-foreground">
        {title}
      </p>
      <p className="mt-1 max-w-md text-sm leading-relaxed text-muted-foreground">
        {message}
      </p>
      {onRetry ? (
        <Button
          type="button"
          variant="outline"
          onClick={onRetry}
          className="mt-4 h-10 gap-2 rounded-xl border-brand-border bg-white px-4 text-sm font-bold"
        >
          <RefreshCw aria-hidden="true" className="size-4" />
          Try Again
        </Button>
      ) : null}
    </div>
  );
}
