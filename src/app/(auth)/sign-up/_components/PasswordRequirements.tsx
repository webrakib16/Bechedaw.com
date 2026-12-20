import { Check, Circle } from "lucide-react";
import { cn } from "@/lib/utils";

type PasswordRequirementsProps = {
  password: string;
};

export default function PasswordRequirements({
  password,
}: PasswordRequirementsProps) {
  const requirements = [
    {
      label: "At least 6 characters",
      met: password.length >= 6,
    },
    {
      label: "At least one uppercase letter",
      met: /[A-Z]/.test(password),
    },
    {
      label: "At least one lowercase letter",
      met: /[a-z]/.test(password),
    },
  ];

  return (
    <div className="rounded-xl border border-brand-border/70 bg-[#fdfaf5] px-4 py-3.5">
      <p className="text-xs font-bold uppercase tracking-[0.08em] text-muted-foreground">
        Password Requirements
      </p>
      <ul className="mt-2.5 grid gap-2">
        {requirements.map((requirement) => (
          <li
            key={requirement.label}
            className={cn(
              "flex items-center gap-2 text-xs font-medium",
              requirement.met ? "text-emerald-700" : "text-muted-foreground"
            )}
          >
            {requirement.met ? (
              <Check
                aria-hidden="true"
                className="size-3.5 shrink-0"
                strokeWidth={2.6}
              />
            ) : (
              <Circle
                aria-hidden="true"
                className="size-3.5 shrink-0"
                strokeWidth={2}
              />
            )}
            {requirement.label}
          </li>
        ))}
      </ul>
    </div>
  );
}
