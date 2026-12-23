"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { FileCheck2, ShieldCheck, XCircle } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/components/providers/AuthProvider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { dashboardApi, type ApiSellerApplication } from "@/services/dashboardApi";

export default function BecomeSellerForm() {
  const router = useRouter();
  const { user } = useAuth();
  const [businessName, setBusinessName] = useState("");
  const [description, setDescription] = useState("");
  const [nidDocument, setNidDocument] = useState("");
  const [existing, setExisting] = useState<ApiSellerApplication | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }
    dashboardApi
      .getMySellerApplication()
      .then((app) => {
        setExisting(app);
        if (app?.status === "approved" || user.isSellerApproved) {
          router.replace("/dashboard/seller");
        }
      })
      .catch(() => {
        // Ignore when user has no application yet
      })
      .finally(() => setLoading(false));
  }, [user, router]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!user) {
      toast.error("Please log in first to apply as a seller.");
      router.push("/sign-in");
      return;
    }
    if (!businessName.trim() || description.trim().length < 10) {
      toast.error("Please enter a business name and at least 10 characters of description.");
      return;
    }

    setSubmitting(true);
    try {
      const app = await dashboardApi.submitSellerApplication({
        businessName: businessName.trim(),
        businessDescription: description.trim(),
        ...(nidDocument.trim() ? { nidOrDocument: nidDocument.trim() } : {}),
      });
      setExisting(app);
      toast.success("Seller application submitted! An admin will review it soon.");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not submit application."
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center rounded-2xl border border-brand-border/80 bg-white p-12">
        <Spinner className="size-6 text-brand-brown-dark" />
      </div>
    );
  }

  if (existing?.status === "pending") {
    return (
      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 sm:p-8">
        <span className="grid size-12 place-items-center rounded-2xl bg-amber-100 text-amber-800">
          <FileCheck2 aria-hidden="true" className="size-6" />
        </span>
        <h2 className="mt-4 text-xl font-extrabold text-foreground">
          Application Pending Review
        </h2>
        <p className="mt-2 max-w-lg text-sm leading-relaxed text-muted-foreground">
          Your application for <strong>{existing.businessName}</strong> is
          awaiting admin approval. Once approved, you will get full access to
          the Seller Dashboard.
        </p>
      </div>
    );
  }

  if (existing?.status === "rejected") {
    return (
      <div className="space-y-4">
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6">
          <span className="grid size-10 place-items-center rounded-xl bg-red-100 text-red-700">
            <XCircle aria-hidden="true" className="size-5" />
          </span>
          <h2 className="mt-3 text-lg font-extrabold text-foreground">
            Previous Application Rejected
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            You can update your business details below and submit a new application.
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          onClick={() => setExisting(null)}
          className="rounded-xl border-brand-border font-bold"
        >
          Apply Again
        </Button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="grid gap-5 rounded-2xl border border-brand-border/80 bg-white p-6 sm:p-8"
    >
      <div className="flex items-start gap-3 rounded-xl bg-secondary/70 p-4 text-sm text-brand-brown-dark">
        <ShieldCheck aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
        <p>
          To keep buyers safe, every seller account is manually verified by an
          admin before listings can be published.
        </p>
      </div>

      <div>
        <label htmlFor="biz-name" className="mb-1.5 block text-sm font-bold text-foreground">
          Business / Shop Name
        </label>
        <Input
          id="biz-name"
          required
          value={businessName}
          onChange={(e) => setBusinessName(e.target.value)}
          placeholder="e.g. Dhaka Gadget Store"
          className="h-11 rounded-xl border-brand-border bg-white"
        />
      </div>

      <div>
        <label htmlFor="biz-desc" className="mb-1.5 block text-sm font-bold text-foreground">
          Business Description
        </label>
        <textarea
          id="biz-desc"
          rows={4}
          required
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Tell buyers what kinds of pre-owned items you sell..."
          className="w-full rounded-xl border border-brand-border bg-white px-3.5 py-3 text-sm text-foreground placeholder:text-muted-foreground/75 focus-visible:border-brand-brown focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange/20"
        />
      </div>

      <div>
        <label htmlFor="biz-nid" className="mb-1.5 block text-sm font-bold text-foreground">
          NID Number / Document URL
        </label>
        <Input
          id="biz-nid"
          value={nidDocument}
          onChange={(e) => setNidDocument(e.target.value)}
          placeholder="e.g. NID-1995-2691234567 or link to document"
          className="h-11 rounded-xl border-brand-border bg-white"
        />
      </div>

      <Button
        type="submit"
        disabled={submitting}
        className="h-12 w-full gap-2 rounded-xl bg-brand-brown-dark text-sm font-bold text-white hover:bg-[#5c2c06] sm:w-fit sm:px-8"
      >
        {submitting ? <Spinner className="size-4" /> : null}
        {submitting ? "Submitting..." : "Submit Seller Application"}
      </Button>
    </form>
  );
}
