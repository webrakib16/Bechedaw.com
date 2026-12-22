"use client";

import { useState, type FormEvent } from "react";
import { FileCheck2, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type BecomeSellerFormProps = {
  existingStatus?: "pending" | "approved" | "rejected" | null;
};

export default function BecomeSellerForm({
  existingStatus = null,
}: BecomeSellerFormProps) {
  const [businessName, setBusinessName] = useState("");
  const [description, setDescription] = useState("");
  const [nidDocument, setNidDocument] = useState("");
  const [submitted, setSubmitted] = useState(existingStatus === "pending");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!businessName.trim() || !description.trim() || !nidDocument.trim()) {
      toast.error("Please fill in all required seller application fields.");
      return;
    }
    setSubmitted(true);
    toast.success(
      "Seller application submitted! An admin will review it soon."
    );
  }

  if (submitted) {
    return (
      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 sm:p-8">
        <span className="grid size-12 place-items-center rounded-2xl bg-amber-100 text-amber-800">
          <FileCheck2 aria-hidden="true" className="size-6" />
        </span>
        <h2 className="mt-4 text-xl font-extrabold text-foreground">
          Application Pending Review
        </h2>
        <p className="mt-2 max-w-lg text-sm leading-relaxed text-muted-foreground">
          Your seller application has been received and is awaiting admin
          approval. Once approved, you will get full access to the Seller
          Dashboard and listing creation tools.
        </p>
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
          required
          value={nidDocument}
          onChange={(e) => setNidDocument(e.target.value)}
          placeholder="e.g. NID-1995-2691234567 or link to document"
          className="h-11 rounded-xl border-brand-border bg-white"
        />
      </div>

      <Button
        type="submit"
        className="h-12 w-full rounded-xl bg-brand-brown-dark text-sm font-bold text-white hover:bg-[#5c2c06] sm:w-fit sm:px-8"
      >
        Submit Seller Application
      </Button>
    </form>
  );
}
