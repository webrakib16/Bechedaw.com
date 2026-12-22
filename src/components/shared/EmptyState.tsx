import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { PackageSearch } from "lucide-react";
import { Button } from "@/components/ui/button";

type EmptyStateProps = {
  icon?: LucideIcon;
  title: string;
  description: string;
  actionLabel?: string;
  actionHref?: string;
  onAction?: () => void;
};

export default function EmptyState({
  icon: Icon = PackageSearch,
  title,
  description,
  actionLabel,
  actionHref,
  onAction,
}: EmptyStateProps) {
  return (
    <div className="rounded-2xl border border-dashed border-brand-border bg-white px-6 py-14 text-center">
      <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-secondary text-brand-brown-dark">
        <Icon aria-hidden="true" className="size-7" strokeWidth={1.8} />
      </span>
      <h3 className="mt-4 text-lg font-extrabold tracking-[-0.02em] text-foreground">
        {title}
      </h3>
      <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
        {description}
      </p>
      {actionLabel && actionHref ? (
        <Button
          asChild
          className="mt-6 h-11 rounded-xl bg-brand-brown-dark px-5 text-sm font-bold text-white hover:bg-[#5c2c06]"
        >
          <Link href={actionHref}>{actionLabel}</Link>
        </Button>
      ) : actionLabel && onAction ? (
        <Button
          type="button"
          onClick={onAction}
          className="mt-6 h-11 rounded-xl bg-brand-brown-dark px-5 text-sm font-bold text-white hover:bg-[#5c2c06]"
        >
          {actionLabel}
        </Button>
      ) : null}
    </div>
  );
}
