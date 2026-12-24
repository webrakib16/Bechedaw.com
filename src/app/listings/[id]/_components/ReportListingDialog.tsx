"use client";

import { useState, type FormEvent } from "react";
import { Flag } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { submitListingReport, type ReportReason } from "@/services/apiProvider";

const REASONS: { value: ReportReason; label: string }[] = [
  { value: "fake_product", label: "Fake Product" },
  { value: "incorrect_description", label: "Incorrect Description" },
  { value: "suspicious_seller", label: "Suspicious Seller" },
  { value: "duplicate_listing", label: "Duplicate Listing" },
  { value: "other", label: "Other" },
];

export default function ReportListingDialog({
  listingId,
  disabled,
}: {
  listingId: string;
  disabled?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState<ReportReason>("incorrect_description");
  const [details, setDetails] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      await submitListingReport(listingId, reason, details.trim() || undefined);
      toast.success("Listing reported. Our moderation team will review it.");
      setDetails("");
      setOpen(false);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not submit report."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          disabled={disabled}
          className="h-9 gap-1.5 rounded-xl px-3 text-xs font-bold text-muted-foreground hover:bg-red-50 hover:text-red-700"
        >
          <Flag className="size-3.5" />
          Report Listing
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md border-brand-border bg-white">
        <DialogHeader>
          <DialogTitle>Report This Listing</DialogTitle>
          <DialogDescription>
            Help keep Bechedaw.com safe. Select a reason and provide optional details.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="grid gap-4 pt-2">
          <div className="grid gap-1.5">
            <label htmlFor="report-reason" className="text-sm font-bold text-foreground">
              Reason
            </label>
            <select
              id="report-reason"
              value={reason}
              onChange={(e) => setReason(e.target.value as ReportReason)}
              className="h-11 w-full rounded-xl border border-brand-border bg-white px-3 text-sm outline-none focus:border-brand-orange"
            >
              {REASONS.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>

          <div className="grid gap-1.5">
            <label htmlFor="report-details" className="text-sm font-bold text-foreground">
              Additional details (optional)
            </label>
            <textarea
              id="report-details"
              rows={3}
              maxLength={1000}
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              placeholder="Describe the issue clearly..."
              className="w-full rounded-xl border border-brand-border bg-white p-3 text-sm outline-none focus:border-brand-orange"
            />
          </div>

          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              className="rounded-xl border-brand-border"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={submitting}
              className="rounded-xl bg-red-600 text-white hover:bg-red-700"
            >
              {submitting ? "Submitting..." : "Submit Report"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
