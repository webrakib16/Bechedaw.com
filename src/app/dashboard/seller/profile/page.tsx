"use client";

import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function SellerProfilePage() {
  const [businessName, setBusinessName] = useState("TechHub BD");
  const [businessDescription, setBusinessDescription] = useState(
    "Pre-owned phones, laptops and audio gear, tested and cleaned before every handover."
  );
  const [phone, setPhone] = useState("+880 1715-556677");

  function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    toast.success("Seller business profile saved (UI preview).");
  }

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="font-sans text-2xl font-extrabold tracking-[-0.03em] text-foreground">
          Seller Profile Settings
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Manage your public shop details visible to buyers.
        </p>
      </div>

      <form
        onSubmit={handleSave}
        className="grid gap-5 rounded-2xl border border-brand-border/80 bg-white p-6 sm:p-8"
      >
        <div>
          <label htmlFor="s-biz" className="mb-1.5 block text-sm font-bold">
            Business Name
          </label>
          <Input
            id="s-biz"
            value={businessName}
            onChange={(e) => setBusinessName(e.target.value)}
            className="h-11 rounded-xl border-brand-border bg-white"
          />
        </div>

        <div>
          <label htmlFor="s-desc" className="mb-1.5 block text-sm font-bold">
            Business Description
          </label>
          <textarea
            id="s-desc"
            rows={4}
            value={businessDescription}
            onChange={(e) => setBusinessDescription(e.target.value)}
            className="w-full rounded-xl border border-brand-border bg-white px-3.5 py-2.5 text-sm focus-visible:border-brand-brown focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange/20"
          />
        </div>

        <div>
          <label htmlFor="s-phone" className="mb-1.5 block text-sm font-bold">
            Contact Phone
          </label>
          <Input
            id="s-phone"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="h-11 rounded-xl border-brand-border bg-white"
          />
        </div>

        <Button
          type="submit"
          className="h-11 w-fit rounded-xl bg-brand-brown-dark px-6 text-sm font-bold text-white hover:bg-[#5c2c06]"
        >
          Save Business Profile
        </Button>
      </form>
    </div>
  );
}
