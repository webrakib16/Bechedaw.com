"use client";

import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { useAuth } from "@/components/providers/AuthProvider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { dashboardApi } from "@/services/dashboardApi";

export default function UserProfilePage() {
  const { user, refreshUser } = useAuth();
  const [name, setName] = useState(user?.name ?? "");
  const [phone, setPhone] = useState(user?.phone ?? "");
  const [address, setAddress] = useState(user?.address ?? "");
  const [profileImage, setProfileImage] = useState(user?.profileImage ?? "");
  const [saving, setSaving] = useState(false);

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    try {
      await dashboardApi.updateProfile({
        name: name.trim(),
        phone: phone.trim() || undefined,
        address: address.trim() || undefined,
        profileImage: profileImage.trim() || undefined,
      });
      await refreshUser();
      toast.success("Profile updated successfully!");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not update profile."
      );
    } finally {
      setSaving(false);
    }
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
            required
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
            value={user?.email ?? ""}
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
          disabled={saving}
          className="h-11 w-fit gap-2 rounded-xl bg-brand-brown-dark px-6 text-sm font-bold text-white hover:bg-[#5c2c06]"
        >
          {saving ? <Spinner className="size-4" /> : null}
          {saving ? "Saving..." : "Save Changes"}
        </Button>
      </form>
    </div>
  );
}
