"use client";

import { Toggle } from "@/components/ui/toggle";
import { cn } from "@/lib/utils";

type RoleOptionProps = {
  title: string;
  selected: boolean;
  onSelect: () => void;
};

export default function RoleOption({
  title,
  selected,
  onSelect,
}: RoleOptionProps) {
  return (
    <Toggle
      variant="outline"
      pressed={selected}
      onPressedChange={onSelect}
      className={cn(
        "h-12 w-full items-center justify-start gap-3 rounded-xl px-4 text-[0.95rem] font-semibold transition-colors focus-visible:border-brand-orange focus-visible:ring-brand-orange/30",
        selected
          ? "border-brand-brown/50 bg-[#fdf3e7] text-foreground hover:bg-[#fdf3e7] hover:text-foreground"
          : "border-brand-border bg-white/70 text-foreground/80 hover:bg-white"
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "grid size-[1.15rem] shrink-0 place-items-center rounded-full border-2 transition-colors",
          selected ? "border-brand-brown-dark" : "border-muted-foreground/45"
        )}
      >
        {selected ? (
          <span className="size-2 rounded-full bg-brand-brown-dark" />
        ) : null}
      </span>
      {title}
    </Toggle>
  );
}
