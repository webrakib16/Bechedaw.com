"use client";

import { useState, type FormEvent } from "react";
import Image from "next/image";
import {
  BadgeCheck,
  CheckCircle2,
  ImageIcon,
  Mail,
  ShieldCheck,
  Store,
  User,
} from "lucide-react";
import { toast } from "sonner";
import {
  SellerAvatar,
  SellerFieldError,
  SellerPanelHeader,
  sellerInputClass,
  sellerPanelClass,
  sellerTextareaClass,
} from "@/components/dashboard/seller/SellerUi";
import { useAuth } from "@/components/providers/AuthProvider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { openBechedawAssistant } from "@/lib/assistant";
import { isValidHttpUrl } from "@/lib/seller";
import { cn } from "@/lib/utils";
import { dashboardApi } from "@/services/dashboardApi";

type ProfileField =
  | "fullName"
  | "businessName"
  | "businessDescription"
  | "phone"
  | "address"
  | "profileImage";

type ProfileErrors = Partial<Record<ProfileField, string>>;

export default function SellerProfilePage() {
  const { user, refreshUser } = useAuth();
  const [fullName, setFullName] = useState(user?.name ?? "");
  const [businessName, setBusinessName] = useState(user?.businessName ?? "");
  const [businessDescription, setBusinessDescription] = useState(
    user?.businessDescription ?? ""
  );
  const [phone, setPhone] = useState(user?.phone ?? "");
  const [address, setAddress] = useState(user?.address ?? "");
  const [profileImage, setProfileImage] = useState(user?.profileImage ?? "");
  const [errors, setErrors] = useState<ProfileErrors>({});
  const [saving, setSaving] = useState(false);

  function clearError(field: ProfileField) {
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  }

  function validate(): ProfileErrors {
    const next: ProfileErrors = {};

    const nameValue = fullName.trim();
    if (nameValue.length < 2) {
      next.fullName = "Full name must be at least 2 characters.";
    } else if (nameValue.length > 100) {
      next.fullName = "Full name must be 100 characters or fewer.";
    }

    const bizValue = businessName.trim();
    if (bizValue && bizValue.length < 2) {
      next.businessName = "Business name must be at least 2 characters.";
    } else if (bizValue.length > 200) {
      next.businessName = "Business name must be 200 characters or fewer.";
    }

    const descValue = businessDescription.trim();
    if (descValue && descValue.length < 10) {
      next.businessDescription =
        "Business description must be at least 10 characters.";
    } else if (descValue.length > 2000) {
      next.businessDescription =
        "Business description must be 2,000 characters or fewer.";
    }

    if (phone.trim().length > 20) {
      next.phone = "Phone number must be 20 characters or fewer.";
    }

    if (address.trim().length > 500) {
      next.address = "Address must be 500 characters or fewer.";
    }

    const imageValue = profileImage.trim();
    if (imageValue && !isValidHttpUrl(imageValue)) {
      next.profileImage =
        "Enter a valid image URL starting with http:// or https://.";
    }

    return next;
  }

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      toast.error("Please fix the highlighted fields before saving.");
      return;
    }

    const payload: {
      name: string;
      phone: string;
      address: string;
      businessName?: string;
      businessDescription?: string;
      profileImage?: string;
    } = {
      name: fullName.trim(),
      phone: phone.trim(),
      address: address.trim(),
    };
    const bizValue = businessName.trim();
    if (bizValue) payload.businessName = bizValue;
    const descValue = businessDescription.trim();
    if (descValue) payload.businessDescription = descValue;
    const imageValue = profileImage.trim();
    if (imageValue) payload.profileImage = imageValue;

    setSaving(true);
    try {
      const updated = await dashboardApi.updateProfile(payload);
      await refreshUser();
      setFullName(updated.name ?? "");
      setBusinessName(updated.businessName ?? "");
      setBusinessDescription(updated.businessDescription ?? "");
      setPhone(updated.phone ?? "");
      setAddress(updated.address ?? "");
      setProfileImage(updated.profileImage ?? updated.avatar ?? "");
      toast.success("Seller profile updated successfully!");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not update profile."
      );
    } finally {
      setSaving(false);
    }
  }

  function askAiForBusinessDescription() {
    const namePart = businessName.trim()
      ? ` for "${businessName.trim()}"`
      : "";
    const currentPart = businessDescription.trim()
      ? ` My current description is: "${businessDescription.trim()}".`
      : "";
    openBechedawAssistant(
      `Help me write a trustworthy seller business description${namePart} on Bechedaw.com for pre-owned goods.${currentPart} Keep it concise, honest and buyer-friendly.`
    );
  }

  const displayName = businessName.trim() || fullName.trim() || "Seller Account";
  const previewImage =
    profileImage.trim() && isValidHttpUrl(profileImage.trim())
      ? profileImage.trim()
      : user?.profileImage;
  const descriptionPreview =
    businessDescription.trim() ||
    fullName.trim() ||
    "Manage your business and personal details.";

  return (
    <div className="max-w-6xl space-y-5">
      {/* Profile summary banner */}
      <section className="relative overflow-hidden rounded-2xl border border-brand-border/80 bg-gradient-to-br from-[#fff7ee] via-[#fffdfa] to-[#fde9d1] p-5 shadow-[0_16px_36px_-30px_rgba(111,53,7,0.45)] sm:p-6">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -right-10 -top-16 size-48 rounded-full bg-brand-orange/20 blur-3xl"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-20 left-1/3 size-44 rounded-full bg-[#f7c97f]/25 blur-3xl"
        />
        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-center gap-4">
            <SellerAvatar
              src={previewImage}
              name={displayName}
              className="size-16 text-base ring-4 ring-white/85"
            />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="truncate font-sans text-lg font-extrabold tracking-[-0.02em] text-foreground sm:text-xl">
                  {displayName}
                </h1>
                <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[10px] font-extrabold text-emerald-700">
                  <BadgeCheck aria-hidden="true" className="size-3.5" />
                  Verified Seller
                </span>
              </div>
              <p className="mt-1 line-clamp-2 max-w-xl text-xs leading-relaxed text-muted-foreground sm:text-sm">
                {descriptionPreview}
              </p>
              <p className="mt-1.5 flex items-center gap-1.5 text-[11px] font-semibold text-muted-foreground">
                <Mail
                  aria-hidden="true"
                  className="size-3.5 shrink-0 text-brand-orange"
                />
                <span className="truncate">{user?.email}</span>
              </p>
            </div>
          </div>
          <span className="inline-flex w-fit shrink-0 items-center gap-1.5 rounded-full border border-brand-orange/30 bg-white/80 px-3.5 py-1.5 text-[11px] font-extrabold text-brand-brown-dark">
            <ShieldCheck
              aria-hidden="true"
              className="size-3.5 text-brand-orange"
            />
            Seller Account
          </span>
        </div>
      </section>

      <form
        onSubmit={handleSave}
        noValidate
        className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start"
      >
        <div className="grid min-w-0 gap-5">
          {/* Business info */}
          <section className={`${sellerPanelClass} p-5 sm:p-6`}>
            <SellerPanelHeader
              icon={Store}
              title="Business Information"
              subtitle="Shown to buyers on your public seller profile and listings."
            />

            <div className="mt-5 grid gap-4">
              <div>
                <label
                  htmlFor="s-biz"
                  className="mb-1.5 block text-[13px] font-extrabold text-foreground"
                >
                  Business Name{" "}
                  <span className="text-[11px] font-medium text-muted-foreground">
                    (Optional)
                  </span>
                </label>
                <Input
                  id="s-biz"
                  maxLength={200}
                  value={businessName}
                  onChange={(event) => {
                    setBusinessName(event.target.value);
                    clearError("businessName");
                  }}
                  aria-invalid={Boolean(errors.businessName)}
                  aria-describedby={
                    errors.businessName ? "s-biz-error" : "s-biz-hint"
                  }
                  placeholder="e.g. Dhaka Gadget Hub"
                  className={cn(
                    sellerInputClass,
                    errors.businessName && "border-red-400"
                  )}
                />
                {errors.businessName ? (
                  <SellerFieldError id="s-biz-error">
                    {errors.businessName}
                  </SellerFieldError>
                ) : (
                  <p id="s-biz-hint" className="mt-1.5 text-xs text-muted-foreground">
                    Your shop or storefront name. 2–200 characters.
                  </p>
                )}
              </div>

              <div>
                <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
                  <label
                    htmlFor="s-desc"
                    className="block text-[13px] font-extrabold text-foreground"
                  >
                    Business Description{" "}
                    <span className="text-[11px] font-medium text-muted-foreground">
                      (Optional)
                    </span>
                  </label>
                  <button
                    type="button"
                    onClick={askAiForBusinessDescription}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-brand-orange/35 bg-[#fff4e5] py-0.5 pl-1 pr-2.5 text-[10.5px] font-extrabold text-brand-brown-dark transition-colors hover:border-brand-orange/60 hover:bg-[#ffecd4]"
                  >
                    <span className="relative block size-4.5 shrink-0 overflow-hidden rounded-full bg-white ring-1 ring-brand-orange/30">
                      <Image
                        src="/images/ai-mascot.png"
                        alt=""
                        fill
                        sizes="18px"
                        className="object-cover object-[50%_28%] scale-[1.22]"
                      />
                    </span>
                    Improve with AI
                  </button>
                </div>
                <textarea
                  id="s-desc"
                  rows={4}
                  maxLength={2000}
                  value={businessDescription}
                  onChange={(event) => {
                    setBusinessDescription(event.target.value);
                    clearError("businessDescription");
                  }}
                  aria-invalid={Boolean(errors.businessDescription)}
                  aria-describedby={
                    errors.businessDescription
                      ? "s-desc-error"
                      : "s-desc-hint"
                  }
                  placeholder="Tell buyers what you sell, how you check items, and what makes your shop trustworthy..."
                  className={cn(
                    sellerTextareaClass,
                    "resize-y",
                    errors.businessDescription && "border-red-400"
                  )}
                />
                {errors.businessDescription ? (
                  <SellerFieldError id="s-desc-error">
                    {errors.businessDescription}
                  </SellerFieldError>
                ) : (
                  <div
                    id="s-desc-hint"
                    className="mt-1.5 flex items-center justify-between gap-3 text-xs text-muted-foreground"
                  >
                    <span>Minimum 10 characters if provided.</span>
                    <span className="shrink-0 tabular-nums">
                      {businessDescription.length}/2000
                    </span>
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* Personal & contact info */}
          <section className={`${sellerPanelClass} p-5 sm:p-6`}>
            <SellerPanelHeader
              icon={User}
              title="Personal & Contact Information"
              subtitle="Your account identity and contact details for order updates."
            />

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="s-name"
                  className="mb-1.5 block text-[13px] font-extrabold text-foreground"
                >
                  Full Name <span className="text-brand-orange">*</span>
                </label>
                <Input
                  id="s-name"
                  required
                  maxLength={100}
                  autoComplete="name"
                  value={fullName}
                  onChange={(event) => {
                    setFullName(event.target.value);
                    clearError("fullName");
                  }}
                  aria-required="true"
                  aria-invalid={Boolean(errors.fullName)}
                  aria-describedby={
                    errors.fullName ? "s-name-error" : undefined
                  }
                  placeholder="e.g. Rafiqul Islam"
                  className={cn(
                    sellerInputClass,
                    errors.fullName && "border-red-400"
                  )}
                />
                <SellerFieldError id="s-name-error">
                  {errors.fullName}
                </SellerFieldError>
              </div>

              <div>
                <label
                  htmlFor="s-email"
                  className="mb-1.5 block text-[13px] font-extrabold text-foreground"
                >
                  Email Address
                </label>
                <Input
                  id="s-email"
                  type="email"
                  value={user?.email ?? ""}
                  readOnly
                  disabled
                  aria-describedby="s-email-hint"
                  className={cn(
                    sellerInputClass,
                    "bg-secondary/60 text-muted-foreground disabled:opacity-100"
                  )}
                />
                <p id="s-email-hint" className="mt-1.5 text-xs text-muted-foreground">
                  Used for sign-in and cannot be changed here.
                </p>
              </div>

              <div>
                <label
                  htmlFor="s-phone"
                  className="mb-1.5 block text-[13px] font-extrabold text-foreground"
                >
                  Contact Phone{" "}
                  <span className="text-[11px] font-medium text-muted-foreground">
                    (Optional)
                  </span>
                </label>
                <Input
                  id="s-phone"
                  type="tel"
                  inputMode="tel"
                  maxLength={20}
                  autoComplete="tel"
                  value={phone}
                  onChange={(event) => {
                    setPhone(event.target.value);
                    clearError("phone");
                  }}
                  aria-invalid={Boolean(errors.phone)}
                  aria-describedby={
                    errors.phone ? "s-phone-error" : "s-phone-hint"
                  }
                  placeholder="e.g. +8801XXXXXXXXX"
                  className={cn(
                    sellerInputClass,
                    errors.phone && "border-red-400"
                  )}
                />
                {errors.phone ? (
                  <SellerFieldError id="s-phone-error">
                    {errors.phone}
                  </SellerFieldError>
                ) : (
                  <p id="s-phone-hint" className="mt-1.5 text-xs text-muted-foreground">
                    Used for buyer and delivery coordination.
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="s-address"
                  className="mb-1.5 block text-[13px] font-extrabold text-foreground"
                >
                  Contact Address{" "}
                  <span className="text-[11px] font-medium text-muted-foreground">
                    (Optional)
                  </span>
                </label>
                <textarea
                  id="s-address"
                  rows={3}
                  maxLength={500}
                  autoComplete="street-address"
                  value={address}
                  onChange={(event) => {
                    setAddress(event.target.value);
                    clearError("address");
                  }}
                  aria-invalid={Boolean(errors.address)}
                  aria-describedby={
                    errors.address ? "s-address-error" : "s-address-hint"
                  }
                  placeholder="e.g. House 12, Road 5, Dhanmondi, Dhaka"
                  className={cn(
                    sellerTextareaClass,
                    "resize-y",
                    errors.address && "border-red-400"
                  )}
                />
                {errors.address ? (
                  <SellerFieldError id="s-address-error">
                    {errors.address}
                  </SellerFieldError>
                ) : (
                  <p id="s-address-hint" className="mt-1.5 text-xs text-muted-foreground">
                    Where buyers can reach you or pick up items.
                  </p>
                )}
              </div>
            </div>
          </section>
        </div>

        <aside className="grid min-w-0 gap-5 lg:sticky lg:top-24">
          {/* Profile photo */}
          <section className={`${sellerPanelClass} min-w-0 overflow-hidden p-5`}>
            <SellerPanelHeader
              icon={ImageIcon}
              title="Profile Photo"
              subtitle="Displayed in your seller dashboard and profile."
            />
            <div className="mt-4 flex items-center gap-3 rounded-2xl border border-brand-border/70 bg-[#fffdfa] p-3">
              <SellerAvatar
                src={previewImage}
                name={displayName}
                className="size-14 text-base"
              />
              <div className="min-w-0">
                <p className="text-xs font-extrabold text-foreground">
                  Photo Preview
                </p>
                <p className="mt-0.5 truncate text-[11px] text-muted-foreground">
                  {profileImage.trim() ? "Using linked image URL" : "Using your initials"}
                </p>
              </div>
            </div>

            <div className="mt-4">
              <label
                htmlFor="s-img"
                className="mb-1.5 block text-[13px] font-extrabold text-foreground"
              >
                Profile Image URL{" "}
                <span className="text-[11px] font-medium text-muted-foreground">
                  (Optional)
                </span>
              </label>
              <Input
                id="s-img"
                type="url"
                value={profileImage}
                onChange={(event) => {
                  setProfileImage(event.target.value);
                  clearError("profileImage");
                }}
                aria-invalid={Boolean(errors.profileImage)}
                aria-describedby={
                  errors.profileImage ? "s-img-error" : "s-img-hint"
                }
                placeholder="https://example.com/shop-logo.jpg"
                className={cn(
                  sellerInputClass,
                  errors.profileImage && "border-red-400"
                )}
              />
              {errors.profileImage ? (
                <SellerFieldError id="s-img-error">
                  {errors.profileImage}
                </SellerFieldError>
              ) : (
                <p id="s-img-hint" className="mt-1.5 text-xs text-muted-foreground">
                  Paste a direct public image link (http or https).
                </p>
              )}
            </div>
          </section>

          {/* Save card */}
          <section className={`${sellerPanelClass} min-w-0 p-5`}>
            <p className="text-sm font-extrabold text-foreground">
              Save Changes
            </p>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              Update your business profile and personal contact details.
              Changes apply immediately across your seller account.
            </p>
            <Button
              type="submit"
              disabled={saving}
              className="mt-4 h-11 w-full gap-2 rounded-xl bg-brand-brown-dark text-sm font-extrabold text-white hover:bg-[#5c2c06]"
            >
              {saving ? (
                <Spinner className="size-4" />
              ) : (
                <CheckCircle2 aria-hidden="true" className="size-4" />
              )}
              {saving ? "Saving..." : "Save Profile"}
            </Button>
            <div className="mt-3 flex items-start gap-2 rounded-xl border border-brand-border/70 bg-secondary/50 p-3 text-[11px] leading-relaxed text-muted-foreground">
              <ShieldCheck
                aria-hidden="true"
                className="mt-0.5 size-3.5 shrink-0 text-brand-orange"
              />
              Your Verified Seller badge stays active as long as your account
              follows Bechedaw marketplace rules.
            </div>
          </section>
        </aside>
      </form>
    </div>
  );
}
