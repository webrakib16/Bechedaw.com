"use client";

import { useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  ClipboardList,
  ImageIcon,
  Info,
  MapPin,
  Package,
  Plus,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import {
  SellerFieldError,
  SellerPanelHeader,
  SellerStatusBadge,
  SellerThumb,
  sellerInputClass,
  sellerPanelClass,
  sellerSelectClass,
  sellerTextareaClass,
} from "@/components/dashboard/seller/SellerUi";
import ConditionBadge from "@/components/shared/ConditionBadge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { openBechedawAssistant } from "@/lib/assistant";
import { formatPrice } from "@/lib/format";
import { isValidHttpUrl } from "@/lib/seller";
import { cn } from "@/lib/utils";
import {
  dashboardApi,
  getId,
  type ApiCategory,
  type ApiListing,
} from "@/services/dashboardApi";

type ListingFormProps = {
  categories: ApiCategory[];
  initialListing?: ApiListing;
};

type FieldName =
  | "title"
  | "description"
  | "categoryId"
  | "condition"
  | "price"
  | "location"
  | "images";

type FieldErrors = Partial<Record<FieldName, string>>;

const MAX_IMAGES = 10;

export default function ListingForm({
  categories,
  initialListing,
}: ListingFormProps) {
  const router = useRouter();
  const isEdit = Boolean(initialListing);

  const initialCatId: string = initialListing?.categoryId
    ? getId(initialListing.categoryId)
    : getId(categories[0]);

  const [title, setTitle] = useState(initialListing?.title ?? "");
  const [description, setDescription] = useState(
    initialListing?.description ?? ""
  );
  const [categoryId, setCategoryId] = useState(initialCatId);
  const [condition, setCondition] = useState<ApiListing["condition"]>(
    initialListing?.condition ?? "like-new"
  );
  const [price, setPrice] = useState(
    initialListing ? String(initialListing.price) : ""
  );
  const [location, setLocation] = useState(initialListing?.location ?? "");
  const [images, setImages] = useState<string[]>(
    (initialListing?.images ?? []).filter(Boolean)
  );
  const [imageInput, setImageInput] = useState("");
  const [imageError, setImageError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [submitting, setSubmitting] = useState(false);

  function clearFieldError(field: FieldName) {
    setFieldErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  }

  function handleAddImage() {
    const value = imageInput.trim();
    if (!value) {
      setImageError("Paste an image URL first.");
      return;
    }
    if (!isValidHttpUrl(value)) {
      setImageError("Enter a valid URL starting with http:// or https://.");
      return;
    }
    if (images.length >= MAX_IMAGES) {
      setImageError(`You can add up to ${MAX_IMAGES} images.`);
      return;
    }
    if (images.includes(value)) {
      setImageError("This image URL is already added.");
      return;
    }
    setImages((prev) => [...prev, value]);
    setImageInput("");
    setImageError(null);
    clearFieldError("images");
  }

  function handleRemoveImage(index: number) {
    setImages((prev) => prev.filter((_, itemIndex) => itemIndex !== index));
  }

  function validate(imagesToCheck: string[]): FieldErrors {
    const errors: FieldErrors = {};
    const trimmedTitle = title.trim();
    if (trimmedTitle.length < 3) {
      errors.title = "Title must be at least 3 characters.";
    } else if (trimmedTitle.length > 200) {
      errors.title = "Title must be 200 characters or fewer.";
    }

    const trimmedDescription = description.trim();
    if (trimmedDescription.length < 10) {
      errors.description = "Description must be at least 10 characters.";
    } else if (trimmedDescription.length > 5000) {
      errors.description = "Description must be 5,000 characters or fewer.";
    }

    if (!categoryId) {
      errors.categoryId = "Select a category.";
    }

    const numericPrice = Number(price);
    if (!price.trim() || Number.isNaN(numericPrice) || numericPrice <= 0) {
      errors.price = "Enter a valid price greater than 0.";
    } else if (numericPrice > 1_000_000) {
      errors.price = "Price cannot exceed BDT 10,00,000.";
    }

    const trimmedLocation = location.trim();
    if (trimmedLocation.length < 2) {
      errors.location = "Location must be at least 2 characters.";
    } else if (trimmedLocation.length > 200) {
      errors.location = "Location must be 200 characters or fewer.";
    }

    if (imagesToCheck.length === 0) {
      errors.images = "Add at least one image URL.";
    } else if (imagesToCheck.length > MAX_IMAGES) {
      errors.images = `You can add up to ${MAX_IMAGES} images.`;
    }

    return errors;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    let imagesToSubmit = images;
    const pendingImage = imageInput.trim();
    if (pendingImage) {
      if (!isValidHttpUrl(pendingImage)) {
        setImageError("Enter a valid URL starting with http:// or https://.");
        return;
      }
      if (images.includes(pendingImage)) {
        setImageError("This image URL is already added.");
        return;
      }
      if (images.length >= MAX_IMAGES) {
        setImageError(`You can add up to ${MAX_IMAGES} images.`);
        return;
      }
      imagesToSubmit = [...images, pendingImage];
      setImages(imagesToSubmit);
      setImageInput("");
      setImageError(null);
    }

    const errors = validate(imagesToSubmit);
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      toast.error("Please fix the highlighted fields before continuing.");
      return;
    }

    const payload = {
      title: title.trim(),
      description: description.trim(),
      categoryId,
      condition,
      price: Number(price),
      location: location.trim(),
      images: imagesToSubmit,
    };

    setSubmitting(true);
    try {
      if (isEdit && initialListing) {
        await dashboardApi.updateListing(getId(initialListing), payload);
        toast.success(
          "Listing updated successfully! It has been re-submitted for admin review."
        );
      } else {
        await dashboardApi.createListing(payload);
        toast.success(
          "Listing submitted with status 'pending' for admin approval."
        );
      }
      router.push("/dashboard/seller/listings");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not save listing."
      );
    } finally {
      setSubmitting(false);
    }
  }

  function askAiForDescription() {
    const categoryName =
      categories.find((cat) => getId(cat) === categoryId)?.name ?? "";
    const details = [
      title.trim() ? `Title: ${title.trim()}` : "",
      categoryName ? `Category: ${categoryName}` : "",
      `Condition: ${condition}`,
    ]
      .filter(Boolean)
      .join(", ");
    openBechedawAssistant(
      `I'm creating a Bechedaw.com listing${
        details ? ` (${details})` : ""
      }. Suggest a clear, honest, buyer-friendly description and 3 quick tips to help it sell faster.`
    );
  }

  const previewTitle = title.trim() || "Your listing title";
  const numericPrice = Number(price);
  const previewPrice =
    price.trim() && Number.isFinite(numericPrice) && numericPrice > 0
      ? formatPrice(numericPrice)
      : "Price not set";
  const previewCategory =
    categories.find((cat) => getId(cat) === categoryId)?.name ?? "Category";
  const previewLocation = location.trim() || "Location";

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_19rem] lg:items-start"
    >
      <div className="grid gap-5">
        {/* Basic details */}
        <section className={`${sellerPanelClass} p-5 sm:p-6`}>
          <SellerPanelHeader
            icon={Package}
            title="Listing Details"
            subtitle="Describe the item clearly so buyers know exactly what they're getting."
          />

          <div className="mt-5 grid gap-4">
            <div>
              <label
                htmlFor="lst-title"
                className="mb-1.5 block text-[13px] font-extrabold text-foreground"
              >
                Title <span className="text-brand-orange">*</span>
              </label>
              <Input
                id="lst-title"
                required
                maxLength={200}
                aria-required="true"
                aria-invalid={Boolean(fieldErrors.title)}
                aria-describedby={
                  fieldErrors.title ? "lst-title-error" : "lst-title-hint"
                }
                value={title}
                onChange={(event) => {
                  setTitle(event.target.value);
                  clearFieldError("title");
                }}
                placeholder="e.g. Sony WH-1000XM4 Wireless Headphones"
                className={cn(
                  sellerInputClass,
                  fieldErrors.title && "border-red-400"
                )}
              />
              {fieldErrors.title ? (
                <SellerFieldError id="lst-title-error">
                  {fieldErrors.title}
                </SellerFieldError>
              ) : (
                <p id="lst-title-hint" className="mt-1.5 text-xs text-muted-foreground">
                  Include brand, model and key feature. 3–200 characters.
                </p>
              )}
            </div>

            <div>
              <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor="lst-desc"
                  className="block text-[13px] font-extrabold text-foreground"
                >
                  Description <span className="text-brand-orange">*</span>
                </label>
                <button
                  type="button"
                  onClick={askAiForDescription}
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
                  Help me write with AI
                </button>
              </div>
              <textarea
                id="lst-desc"
                rows={5}
                required
                maxLength={5000}
                aria-required="true"
                aria-invalid={Boolean(fieldErrors.description)}
                aria-describedby={
                  fieldErrors.description
                    ? "lst-desc-error"
                    : "lst-desc-hint"
                }
                value={description}
                onChange={(event) => {
                  setDescription(event.target.value);
                  clearFieldError("description");
                }}
                placeholder="Describe condition, accessories included, usage duration, warranty or reason for selling..."
                className={cn(
                  sellerTextareaClass,
                  "resize-y",
                  fieldErrors.description && "border-red-400"
                )}
              />
              {fieldErrors.description ? (
                <SellerFieldError id="lst-desc-error">
                  {fieldErrors.description}
                </SellerFieldError>
              ) : (
                <div
                  id="lst-desc-hint"
                  className="mt-1.5 flex items-center justify-between gap-3 text-xs text-muted-foreground"
                >
                  <span>Minimum 10 characters. Be honest about wear and defects.</span>
                  <span className="shrink-0 tabular-nums">
                    {description.length}/5000
                  </span>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Category, condition, price, location */}
        <section className={`${sellerPanelClass} p-5 sm:p-6`}>
          <SellerPanelHeader
            icon={ClipboardList}
            title="Category, Condition & Pricing"
            subtitle="Accurate details help buyers find your listing and trust it."
          />

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="lst-cat"
                className="mb-1.5 block text-[13px] font-extrabold text-foreground"
              >
                Category <span className="text-brand-orange">*</span>
              </label>
              <select
                id="lst-cat"
                value={categoryId}
                onChange={(event) => {
                  setCategoryId(event.target.value);
                  clearFieldError("categoryId");
                }}
                aria-required="true"
                aria-invalid={Boolean(fieldErrors.categoryId)}
                aria-describedby={
                  fieldErrors.categoryId ? "lst-cat-error" : undefined
                }
                className={cn(
                  sellerSelectClass,
                  fieldErrors.categoryId && "border-red-400"
                )}
              >
                {categories.length === 0 ? (
                  <option value="">No categories available</option>
                ) : (
                  categories.map((cat) => {
                    const cid = getId(cat);
                    return (
                      <option key={cid} value={cid}>
                        {cat.name}
                      </option>
                    );
                  })
                )}
              </select>
              <SellerFieldError id="lst-cat-error">
                {fieldErrors.categoryId}
              </SellerFieldError>
            </div>

            <div>
              <label
                htmlFor="lst-cond"
                className="mb-1.5 block text-[13px] font-extrabold text-foreground"
              >
                Condition <span className="text-brand-orange">*</span>
              </label>
              <select
                id="lst-cond"
                value={condition}
                onChange={(event) => {
                  setCondition(event.target.value as ApiListing["condition"]);
                  clearFieldError("condition");
                }}
                aria-required="true"
                className={sellerSelectClass}
              >
                <option value="new">New</option>
                <option value="like-new">Like New</option>
                <option value="used">Used</option>
                <option value="refurbished">Refurbished</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="lst-price"
                className="mb-1.5 block text-[13px] font-extrabold text-foreground"
              >
                Price (BDT) <span className="text-brand-orange">*</span>
              </label>
              <div className="relative">
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3.5 top-1/2 z-10 -translate-y-1/2 text-sm font-extrabold text-brand-brown-dark"
                >
                  ৳
                </span>
                <Input
                  id="lst-price"
                  type="number"
                  inputMode="decimal"
                  min={1}
                  max={1_000_000}
                  step="any"
                  required
                  aria-required="true"
                  aria-invalid={Boolean(fieldErrors.price)}
                  aria-describedby={
                    fieldErrors.price ? "lst-price-error" : "lst-price-hint"
                  }
                  value={price}
                  onChange={(event) => {
                    setPrice(event.target.value);
                    clearFieldError("price");
                  }}
                  placeholder="e.g. 18500"
                  className={cn(
                    sellerInputClass,
                    "pl-8",
                    fieldErrors.price && "border-red-400"
                  )}
                />
              </div>
              {fieldErrors.price ? (
                <SellerFieldError id="lst-price-error">
                  {fieldErrors.price}
                </SellerFieldError>
              ) : (
                <p id="lst-price-hint" className="mt-1.5 text-xs text-muted-foreground">
                  Set a fair price up to BDT 10,00,000.
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="lst-loc"
                className="mb-1.5 block text-[13px] font-extrabold text-foreground"
              >
                Location <span className="text-brand-orange">*</span>
              </label>
              <Input
                id="lst-loc"
                required
                maxLength={200}
                aria-required="true"
                aria-invalid={Boolean(fieldErrors.location)}
                aria-describedby={
                  fieldErrors.location ? "lst-loc-error" : "lst-loc-hint"
                }
                value={location}
                onChange={(event) => {
                  setLocation(event.target.value);
                  clearFieldError("location");
                }}
                placeholder="e.g. Dhanmondi, Dhaka"
                className={cn(
                  sellerInputClass,
                  fieldErrors.location && "border-red-400"
                )}
              />
              {fieldErrors.location ? (
                <SellerFieldError id="lst-loc-error">
                  {fieldErrors.location}
                </SellerFieldError>
              ) : (
                <p id="lst-loc-hint" className="mt-1.5 text-xs text-muted-foreground">
                  Area and city where the item is available.
                </p>
              )}
            </div>
          </div>
        </section>

        {/* Photos */}
        <section className={`${sellerPanelClass} p-5 sm:p-6`}>
          <SellerPanelHeader
            icon={ImageIcon}
            title="Photos"
            subtitle="Add direct image URLs. The first image is used as the cover photo."
            action={
              <span className="inline-flex items-center rounded-full border border-brand-border bg-secondary px-2.5 py-1 text-[11px] font-extrabold text-brand-brown-dark">
                {images.length}/{MAX_IMAGES} images
              </span>
            }
          />

          <div className="mt-5">
            <label
              htmlFor="lst-img"
              className="mb-1.5 block text-[13px] font-extrabold text-foreground"
            >
              Image URL <span className="text-brand-orange">*</span>
            </label>
            <div className="flex flex-col gap-2 sm:flex-row">
              <Input
                id="lst-img"
                type="url"
                value={imageInput}
                onChange={(event) => {
                  setImageInput(event.target.value);
                  if (imageError) setImageError(null);
                  clearFieldError("images");
                }}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    event.preventDefault();
                    handleAddImage();
                  }
                }}
                disabled={images.length >= MAX_IMAGES}
                aria-invalid={Boolean(imageError || fieldErrors.images)}
                aria-describedby={
                  imageError
                    ? "lst-img-error"
                    : fieldErrors.images
                      ? "lst-images-error"
                      : "lst-img-hint"
                }
                placeholder="https://images.unsplash.com/..."
                className={cn(
                  sellerInputClass,
                  (imageError || fieldErrors.images) && "border-red-400"
                )}
              />
              <Button
                type="button"
                variant="outline"
                onClick={handleAddImage}
                disabled={images.length >= MAX_IMAGES}
                className="h-11 shrink-0 gap-1.5 rounded-xl border-brand-border bg-[#fffaf4] px-4 text-xs font-extrabold text-brand-brown-dark hover:border-brand-orange/50 hover:bg-[#fff3e2]"
              >
                <Plus aria-hidden="true" className="size-4" />
                Add Image
              </Button>
            </div>
            {imageError ? (
              <SellerFieldError id="lst-img-error">
                {imageError}
              </SellerFieldError>
            ) : fieldErrors.images ? (
              <SellerFieldError id="lst-images-error">
                {fieldErrors.images}
              </SellerFieldError>
            ) : (
              <p id="lst-img-hint" className="mt-1.5 text-xs text-muted-foreground">
                Paste a public direct image link (http or https). Press Enter or
                click Add Image to attach it.
              </p>
            )}
          </div>

          {images.length === 0 ? (
            <div className="mt-4 flex flex-col items-center justify-center rounded-2xl border border-dashed border-brand-border bg-[#fffaf4] px-5 py-8 text-center">
              <span className="grid size-11 place-items-center rounded-full bg-secondary text-brand-brown-dark">
                <ImageIcon aria-hidden="true" className="size-5" />
              </span>
              <p className="mt-3 text-sm font-extrabold text-foreground">
                No images added yet
              </p>
              <p className="mt-1 max-w-xs text-xs leading-relaxed text-muted-foreground">
                A clear cover photo helps your listing get approved faster and
                sell quicker.
              </p>
            </div>
          ) : (
            <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {images.map((src, index) => (
                <li
                  key={`${src}-${index}`}
                  className="group relative overflow-hidden rounded-2xl border border-brand-border/80 bg-secondary"
                >
                  <SellerThumb
                    src={src}
                    alt={`Listing image ${index + 1}`}
                    className="aspect-[4/3] w-full rounded-none"
                  />
                  {index === 0 ? (
                    <span className="absolute left-2 top-2 rounded-full bg-brand-brown-dark/95 px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-[0.06em] text-white">
                      Cover
                    </span>
                  ) : null}
                  <button
                    type="button"
                    onClick={() => handleRemoveImage(index)}
                    aria-label={`Remove image ${index + 1}`}
                    className="absolute right-2 top-2 grid size-7 cursor-pointer place-items-center rounded-full bg-white/95 text-red-600 shadow-sm transition-colors hover:bg-red-600 hover:text-white"
                  >
                    <Trash2 aria-hidden="true" className="size-3.5" />
                  </button>
                  <span className="absolute bottom-2 left-2 rounded-full bg-black/55 px-2 py-0.5 text-[9px] font-bold text-white">
                    #{index + 1}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:items-center">
          <Button
            type="submit"
            disabled={submitting}
            className="h-11 gap-2 rounded-xl bg-brand-brown-dark px-6 text-sm font-extrabold text-white hover:bg-[#5c2c06]"
          >
            {submitting ? (
              <Spinner className="size-4" />
            ) : (
              <CheckCircle2 aria-hidden="true" className="size-4" />
            )}
            {submitting
              ? "Saving..."
              : isEdit
                ? "Save Changes"
                : "Submit for Approval"}
          </Button>
          <Button
            asChild
            variant="outline"
            className="h-11 rounded-xl border-brand-border bg-white px-6 text-sm font-bold"
          >
            <Link href="/dashboard/seller/listings">Cancel</Link>
          </Button>
          <p className="text-xs text-muted-foreground sm:ml-auto">
            <span className="text-brand-orange">*</span> Required fields
          </p>
        </div>
      </div>

      {/* Sidebar: live preview + guidance */}
      <aside className="grid gap-5">
        <section className={sellerPanelClass}>
          <div className="p-5">
            <SellerPanelHeader
              icon={Package}
              title="Live Preview"
              subtitle="How buyers will see your listing once approved."
            />
            <div className="mt-4 overflow-hidden rounded-2xl border border-brand-border/80 bg-[#fffdfa]">
              <SellerThumb
                src={images[0]}
                alt={previewTitle}
                className="h-36 w-full rounded-none"
                icon={ImageIcon}
              />
              <div className="p-3.5">
                <div className="flex flex-wrap items-center gap-1.5">
                  <SellerStatusBadge
                    status={initialListing?.status ?? "pending"}
                    label={isEdit ? undefined : "Pending Review"}
                  />
                  <ConditionBadge
                    condition={condition}
                    className="px-2 py-0.5 text-[0.58rem]"
                  />
                </div>
                <p className="mt-2 line-clamp-2 text-sm font-extrabold leading-snug text-foreground">
                  {previewTitle}
                </p>
                <p className="mt-1 text-base font-extrabold text-brand-brown-dark">
                  {previewPrice}
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-semibold text-muted-foreground">
                  <span className="inline-flex items-center gap-1">
                    <MapPin aria-hidden="true" className="size-3.5 text-brand-orange" />
                    {previewLocation}
                  </span>
                  <span className="rounded-full bg-secondary px-2 py-0.5 text-[10px] font-bold text-brand-brown-dark">
                    {previewCategory}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className={`${sellerPanelClass} p-5`}>
          <SellerPanelHeader
            icon={ClipboardList}
            title={isEdit ? "Editing Guidelines" : "Approval Checklist"}
          />
          <ul className="mt-3 grid gap-2.5 text-xs leading-relaxed text-muted-foreground">
            {[
              "Use a clear, accurate title with brand and model.",
              "Describe condition, accessories and any flaws honestly.",
              "Choose the right category and condition.",
              `Add 1–${MAX_IMAGES} working direct image URLs.`,
              "Set a fair price in BDT and your real location.",
            ].map((tip) => (
              <li key={tip} className="flex items-start gap-2">
                <CheckCircle2
                  aria-hidden="true"
                  className="mt-0.5 size-3.5 shrink-0 text-emerald-600"
                />
                <span>{tip}</span>
              </li>
            ))}
          </ul>

          <div className="mt-4 flex items-start gap-2 rounded-xl border border-brand-orange/25 bg-[#fff7ec] p-3 text-[11px] leading-relaxed text-brand-brown-dark">
            <Info aria-hidden="true" className="mt-0.5 size-3.5 shrink-0" />
            {isEdit ? (
              <span>
                Saving changes re-submits this listing for admin review (status
                becomes Pending). Listings with an active confirmed order cannot
                be modified.
              </span>
            ) : (
              <span>
                New listings are saved with Pending status. They go live on
                Bechedaw.com after an admin approves them.
              </span>
            )}
          </div>
        </section>
      </aside>
    </form>
  );
}
