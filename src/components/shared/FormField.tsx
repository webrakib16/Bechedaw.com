import type { ComponentProps, ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

type FormFieldProps = ComponentProps<"input"> & {
  id: string;
  label: string;
  icon: LucideIcon;
  error?: string;
  hint?: string;
  optional?: boolean;
  rightElement?: ReactNode;
};

export default function FormField({
  id,
  label,
  icon: Icon,
  error,
  hint,
  optional = false,
  rightElement,
  className,
  ...inputProps
}: FormFieldProps) {
  return (
    <div>
      <label
        htmlFor={id}
        className="mb-2.5 block text-[0.95rem] font-bold text-foreground"
      >
        {label}
        {optional ? (
          <span className="ml-1.5 text-xs font-medium text-muted-foreground">
            (Optional)
          </span>
        ) : null}
      </label>

      <div className="relative">
        <Icon
          aria-hidden="true"
          strokeWidth={1.8}
          className="pointer-events-none absolute left-4 top-1/2 z-10 size-[1.15rem] -translate-y-1/2 text-muted-foreground/75"
        />
        <Input
          id={id}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          className={cn(
            "h-12 rounded-xl bg-white pl-11 pr-11 text-[0.95rem] text-foreground placeholder:text-muted-foreground/75 disabled:cursor-not-allowed disabled:opacity-60",
            error
              ? "border-red-400 focus-visible:border-red-500 focus-visible:ring-red-500/10"
              : "border-brand-border focus-visible:border-brand-brown focus-visible:ring-brand-orange/15",
            className
          )}
          {...inputProps}
        />
        {rightElement ? (
          <div className="absolute right-3 top-1/2 z-10 -translate-y-1/2">
            {rightElement}
          </div>
        ) : null}
      </div>

      {error ? (
        <p
          id={`${id}-error`}
          className="mt-2 text-xs font-medium text-red-600"
        >
          {error}
        </p>
      ) : hint ? (
        <p className="mt-2 text-xs text-muted-foreground">{hint}</p>
      ) : null}
    </div>
  );
}
