"use client";

import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function UserProfilePage() {
  const [name, setName] = useState("Rafiqul Islam");
  const [phone, setPhone] = useState("+880 1711-223344");
  const [address, setAddress] = useState("House 12, Road 7, Dhanmondi, Dhaka");
  const [profileImage, setProfileImage] = useState("");

  function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    toast.success("Profile changes saved (UI preview — connects to DB in Part C).");
  }

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="font-sans text-2xl font-extrabold tracking-[-0.03em] text-foreground">
          Profile Settings
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Update your personal details and default shipping address.
        </p>
      </div>

      <form
        onSubmit={handleSave}
        className="grid gap-5 rounded-2xl border border-brand-border/80 bg-white p-6 sm:p-8"
      >
        <div>
          <label htmlFor="u-name" className="mb-1.5 block text-sm font-bold">
            Full Name
          </label>
          <Input
            id="u-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="h-11 rounded-xl border-brand-border bg-white"
          />
        </div>

        <div>
          <label htmlFor="u-email" className="mb-1.5 block text-sm font-bold">
            Email (Read only)
          </label>
          <Input
            id="u-email"
            disabled
            value="rafiq@bechedaw.com"
            className="h-11 rounded-xl border-brand-border bg-secondary/60"
          />
        </div>

        <div>
          <label htmlFor="u-phone" className="mb-1.5 block text-sm font-bold">
            Phone Number
          </label>
          <Input
            id="u-phone"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="h-11 rounded-xl border-brand-border bg-white"
          />
        </div>

        <div>
          <label htmlFor="u-address" className="mb-1.5 block text-sm font-bold">
            Shipping Address
          </label>
          <textarea
            id="u-address"
            rows={3}
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            className="w-full rounded-xl border border-brand-border bg-white px-3.5 py-2.5 text-sm focus-visible:border-brand-brown focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange/20"
          />
        </div>

        <div>
          <label htmlFor="u-img" className="mb-1.5 block text-sm font-bold">
            Profile Image URL
          </label>
          <Input
            id="u-img"
            value={profileImage}
            onChange={(e) => setProfileImage(e.target.value)}
            placeholder="https://example.com/avatar.jpg"
            className="h-11 rounded-xl border-brand-border bg-white"
          />
        </div>

        <Button
          type="submit"
          className="h-11 w-fit rounded-xl bg-brand-brown-dark px-6 text-sm font-bold text-white hover:bg-[#5c2c06]"
        >
          Save Changes
        </Button>
      </form>
    </div>
  );
}
