"use client";

import { useState, type FormEvent } from "react";
import { Spinner } from "@/components/ui/spinner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { AdminFieldError, adminTextareaClass } from "./AdminUi";

export default function AdminReasonDialog({
  open,
  onOpenChange,
  title,
  description,
  label = "Reason (optional)",
  placeholder = "Write a short note...",
  confirmLabel,
  busy = false,
  destructive = false,
  reasonRequired = false,
  onConfirm,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  label?: string;
  placeholder?: string;
  confirmLabel: string;
  busy?: boolean;
  destructive?: boolean;
  reasonRequired?: boolean;
  onConfirm: (reason: string) => void | Promise<void>;
}) {
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string | null>(null);

  function handleOpenChange(next: boolean) {
    if (!next && busy) return;
    if (!next) {
      setReason("");
      setError(null);
    }
    onOpenChange(next);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = reason.trim();
    if (reasonRequired && trimmed.length < 3) {
      setError("Please provide a short reason (at least 3 characters).");
      return;
    }
    setError(null);
    await onConfirm(trimmed);
    setReason("");
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="rounded-2xl border-brand-border bg-white sm:max-w-lg">
        <form onSubmit={(event) => void handleSubmit(event)}>
          <DialogHeader>
            <DialogTitle className="text-lg font-extrabold tracking-[-0.02em] text-foreground">
              {title}
            </DialogTitle>
            <DialogDescription className="text-xs leading-relaxed text-muted-foreground sm:text-sm">
              {description}
            </DialogDescription>
          </DialogHeader>

          <div className="mt-4">
            <label
              htmlFor="admin-reason-input"
              className="mb-1.5 block text-xs font-extrabold uppercase tracking-[0.06em] text-brand-brown-dark"
            >
              {label}
            </label>
            <textarea
              id="admin-reason-input"
              value={reason}
              onChange={(event) => {
                setReason(event.target.value);
                if (error) setError(null);
              }}
              rows={3}
              maxLength={500}
              placeholder={placeholder}
              aria-invalid={Boolean(error)}
              aria-describedby={error ? "admin-reason-error" : undefined}
              className={cn(
                adminTextareaClass,
                error && "border-red-300 focus-visible:border-red-400"
              )}
            />
            <AdminFieldError id="admin-reason-error">{error}</AdminFieldError>
          </div>

          <DialogFooter className="mt-5 gap-2">
            <Button
              type="button"
              variant="outline"
              disabled={busy}
              onClick={() => handleOpenChange(false)}
              className="h-10 rounded-xl border-brand-border bg-white text-sm font-bold"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={busy}
              className={cn(
                "h-10 min-w-[7.5rem] gap-2 rounded-xl text-sm font-extrabold text-white",
                destructive
                  ? "bg-red-600 hover:bg-red-700"
                  : "bg-brand-brown-dark hover:bg-[#5c2c06]"
              )}
            >
              {busy ? <Spinner className="size-4" /> : null}
              {confirmLabel}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
