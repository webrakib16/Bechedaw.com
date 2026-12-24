"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Flag, ExternalLink } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { apiFetch } from "@/lib/api";
import { formatDate } from "@/lib/format";

type ReportItem = {
  _id: string;
  listingId: string;
  reason: string;
  details?: string;
  status: "pending" | "reviewed" | "resolved" | "dismissed";
  adminNote?: string;
  createdAt: string;
  listing?: { _id?: string; title?: string; status?: string; price?: number } | null;
  reporter?: { name?: string; email?: string } | null;
  seller?: { name?: string; businessName?: string } | null;
};

const reasonLabels: Record<string, string> = {
  fake_product: "Fake Product",
  incorrect_description: "Incorrect Description",
  suspicious_seller: "Suspicious Seller",
  duplicate_listing: "Duplicate Listing",
  other: "Other",
};

const statusBadge: Record<string, string> = {
  pending: "bg-amber-50 text-amber-800 border-amber-200",
  reviewed: "bg-sky-50 text-sky-800 border-sky-200",
  resolved: "bg-emerald-50 text-emerald-800 border-emerald-200",
  dismissed: "bg-secondary text-muted-foreground border-brand-border",
};

export default function AdminReportsPage() {
  const [reports, setReports] = useState<ReportItem[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);

  const loadReports = useCallback(async () => {
    setLoading(true);
    try {
      const qs =
        statusFilter !== "all" ? `?status=${encodeURIComponent(statusFilter)}` : "";
      const res = await apiFetch<{ items: ReportItem[] }>(`/reports${qs}`);
      setReports(res.data?.items ?? []);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not load reports."
      );
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    void loadReports();
  }, [loadReports]);

  async function moderate(
    id: string,
    status: "reviewed" | "resolved" | "dismissed",
    archiveListing = false
  ) {
    setBusyId(id);
    try {
      await apiFetch(`/reports/${encodeURIComponent(id)}`, {
        method: "PATCH",
        body: JSON.stringify({
          status,
          archiveListing,
          adminNote: archiveListing
            ? "Listing removed by admin after moderation report."
            : undefined,
        }),
      });
      toast.success(
        archiveListing
          ? "Report resolved and listing removed."
          : `Report marked as ${status}.`
      );
      void loadReports();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not update report."
      );
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="grid gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-brand-border/80 bg-white p-4">
        <div className="flex flex-wrap items-center gap-2">
          {["all", "pending", "reviewed", "resolved", "dismissed"].map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setStatusFilter(tab)}
              className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-bold capitalize transition-colors ${
                statusFilter === tab
                  ? "bg-brand-brown-dark text-white"
                  : "bg-secondary text-foreground/75 hover:bg-accent"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
        <span className="text-xs font-semibold text-muted-foreground">
          {reports.length} report{reports.length === 1 ? "" : "s"}
        </span>
      </div>

      {loading ? (
        <div className="flex min-h-[240px] items-center justify-center rounded-2xl border border-brand-border/80 bg-white">
          <Spinner className="size-6 text-brand-brown-dark" />
        </div>
      ) : reports.length === 0 ? (
        <div className="rounded-2xl border border-brand-border/80 bg-white p-10 text-center">
          <Flag className="mx-auto size-8 text-muted-foreground" />
          <p className="mt-3 text-sm font-bold text-foreground">
            No reported listings found
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Flagged listings submitted by users will appear here for moderation.
          </p>
        </div>
      ) : (
        <ul className="grid gap-4">
          {reports.map((report) => (
            <li
              key={report._id}
              className="rounded-2xl border border-brand-border/80 bg-white p-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[0.68rem] font-bold uppercase ${statusBadge[report.status] ?? ""}`}
                    >
                      {report.status}
                    </span>
                    <span className="rounded-full bg-red-50 px-2.5 py-0.5 text-[0.68rem] font-bold text-red-700">
                      {reasonLabels[report.reason] ?? report.reason}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {formatDate(report.createdAt)}
                    </span>
                  </div>

                  <p className="mt-2.5 text-base font-extrabold text-foreground">
                    {report.listing?.title ?? "Listing"}
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    Reported by{" "}
                    <strong className="text-foreground">
                      {report.reporter?.name ?? "User"}
                    </strong>
                    {report.seller
                      ? ` · Seller: ${report.seller.businessName ?? report.seller.name ?? "Seller"}`
                      : ""}
                  </p>
                  {report.details ? (
                    <p className="mt-2 rounded-xl bg-background/70 p-3 text-sm text-foreground/85">
                      {report.details}
                    </p>
                  ) : null}
                </div>

                <Link
                  href={`/listings/${report.listingId}`}
                  target="_blank"
                  className="inline-flex items-center gap-1 rounded-xl border border-brand-border px-3 py-1.5 text-xs font-bold text-brand-brown-dark hover:bg-secondary"
                >
                  View Listing
                  <ExternalLink className="size-3.5" />
                </Link>
              </div>

              <div className="mt-4 flex flex-wrap gap-2 border-t border-brand-border/60 pt-3.5">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={busyId === report._id || report.status === "dismissed"}
                  onClick={() => void moderate(report._id, "dismissed", false)}
                  className="rounded-xl border-brand-border text-xs font-bold"
                >
                  Dismiss
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={busyId === report._id || report.status === "resolved"}
                  onClick={() => void moderate(report._id, "resolved", false)}
                  className="rounded-xl border-emerald-200 bg-emerald-50 text-xs font-bold text-emerald-700 hover:bg-emerald-100"
                >
                  Mark Resolved
                </Button>
                <Button
                  type="button"
                  size="sm"
                  disabled={busyId === report._id}
                  onClick={() => void moderate(report._id, "resolved", true)}
                  className="rounded-xl bg-red-600 text-xs font-bold text-white hover:bg-red-700"
                >
                  Resolve &amp; Remove Listing
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
