"use client";

import { useState, type ComponentProps } from "react";
import { Eye, EyeOff, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import FormField from "@/components/shared/FormField";

type PasswordInputProps = Omit<ComponentProps<"input">, "type"> & {
  id: string;
  label: string;
  error?: string;
  hint?: string;
};

export default function PasswordInput({
  id,
  label,
  error,
  hint,
  ...inputProps
}: PasswordInputProps) {
  const [visible, setVisible] = useState(false);

  return (
    <FormField
      id={id}
      label={label}
      icon={Lock}
      type={visible ? "text" : "password"}
      error={error}
      hint={hint}
      rightElement={
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          onClick={() => setVisible((current) => !current)}
          aria-label={visible ? "Hide password" : "Show password"}
          className="rounded-lg text-muted-foreground hover:bg-secondary hover:text-foreground focus-visible:border-brand-orange focus-visible:ring-brand-orange/30"
        >
          {visible ? (
            <Eye
              aria-hidden="true"
              className="size-5!"
              strokeWidth={1.8}
            />
          ) : (
            <EyeOff
              aria-hidden="true"
              className="size-5!"
              strokeWidth={1.8}
            />
          )}
        </Button>
      }
      {...inputProps}
    />
  );
}
