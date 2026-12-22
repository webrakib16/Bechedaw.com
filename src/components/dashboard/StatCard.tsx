import type { LucideIcon } from "lucide-react";
import { Card } from "@/components/ui/card";

type StatCardProps = {
  label: string;
  value: string | number;
  hint?: string;
  icon: LucideIcon;
};

export default function StatCard({
  label,
  value,
  hint,
  icon: Icon,
}: StatCardProps) {
  return (
    <Card className="gap-0 rounded-2xl border border-brand-border/80 bg-white p-5 ring-0 shadow-[0_14px_30px_-26px_rgba(111,53,7,0.4)]">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.1em] text-muted-foreground">
            {label}
          </p>
          <p className="mt-2 font-sans text-2xl font-extrabold tracking-[-0.03em] text-foreground sm:text-3xl">
            {value}
          </p>
          {hint ? (
            <p className="mt-1.5 text-xs font-medium text-muted-foreground">
              {hint}
            </p>
          ) : null}
        </div>
        <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-secondary text-brand-brown-dark">
          <Icon aria-hidden="true" className="size-5" strokeWidth={2} />
        </span>
      </div>
    </Card>
  );
}
