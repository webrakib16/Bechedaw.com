"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { Category, Listing } from "@/types";

type ListingFormProps = {
  categories: Category[];
  initialListing?: Listing;
};

const selectClass =
  "h-11 w-full rounded-xl border border-brand-border bg-white px-3 text-sm font-medium text-foreground focus-visible:border-brand-brown focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange/20";

export default function ListingForm({
  categories,
  initialListing,
}: ListingFormProps) {
  const router = useRouter();
  const isEdit = Boolean(initialListing);

  const [title, setTitle] = useState(initialListing?.title ?? "");
  const [description, setDescription] = useState(
    initialListing?.description ?? ""
  );
  const [categoryId, setCategoryId] = useState(
    initialListing?.categoryId ?? categories[0]?.id ?? ""
  );
  const [condition, setCondition] = useState(
    initialListing?.condition ?? "like-new"
  );
  const [price, setPrice] = useState(
    initialListing ? String(initialListing.price) : ""
  );
  const [location, setLocation] = useState(initialListing?.location ?? "");
  const [imageUrl, setImageUrl] = useState(initialListing?.images[0] ?? "");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!title.trim() || !description.trim() || !price || Number(price) <= 0) {
      toast.error("Please fill in title, description, and a valid price.");
      return;
    }
    toast.success(
      isEdit
        ? "Listing updated (UI preview)."
        : "Listing submitted with status 'pending' for admin approval."
    );
    router.push("/dashboard/seller/listings");
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="grid gap-5 rounded-2xl border border-brand-border/80 bg-white p-6 sm:p-8"
    >
      <div>
        <label htmlFor="lst-title" className="mb-1.5 block text-sm font-bold">
          Listing Title
        </label>
        <Input
          id="lst-title"
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g. Sony WH-1000XM4 Wireless Headphones"
          className="h-11 rounded-xl border-brand-border bg-white"
        />
      </div>

      <div>
        <label htmlFor="lst-desc" className="mb-1.5 block text-sm font-bold">
          Description
        </label>
        <textarea
          id="lst-desc"
          rows={4}
          required
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Describe condition, accessories, usage duration..."
          className="w-full rounded-xl border border-brand-border bg-white px-3.5 py-2.5 text-sm focus-visible:border-brand-brown focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange/20"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="lst-cat" className="mb-1.5 block text-sm font-bold">
            Category
          </label>
          <select
            id="lst-cat"
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            className={selectClass}
          >
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="lst-cond" className="mb-1.5 block text-sm font-bold">
            Condition
          </label>
          <select
            id="lst-cond"
            value={condition}
            onChange={(e) =>
              setCondition(e.target.value as Listing["condition"])
            }
            className={selectClass}
          >
            <option value="new">New</option>
            <option value="like-new">Like New</option>
            <option value="used">Used</option>
            <option value="refurbished">Refurbished</option>
          </select>
        </div>

        <div>
          <label htmlFor="lst-price" className="mb-1.5 block text-sm font-bold">
            Price (BDT)
          </label>
          <Input
            id="lst-price"
            type="number"
            min={1}
            required
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            placeholder="e.g. 18500"
            className="h-11 rounded-xl border-brand-border bg-white"
          />
        </div>

        <div>
          <label htmlFor="lst-loc" className="mb-1.5 block text-sm font-bold">
            Location
          </label>
          <Input
            id="lst-loc"
            required
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="e.g. Dhanmondi, Dhaka"
            className="h-11 rounded-xl border-brand-border bg-white"
          />
        </div>
      </div>

      <div>
        <label htmlFor="lst-img" className="mb-1.5 block text-sm font-bold">
          Image URL
        </label>
        <Input
          id="lst-img"
          type="url"
          value={imageUrl}
          onChange={(e) => setImageUrl(e.target.value)}
          placeholder="https://images.unsplash.com/..."
          className="h-11 rounded-xl border-brand-border bg-white"
        />
      </div>

      <div className="flex flex-wrap gap-3 pt-2">
        <Button
          type="submit"
          className="h-11 rounded-xl bg-brand-brown-dark px-6 text-sm font-bold text-white hover:bg-[#5c2c06]"
        >
          {isEdit ? "Update Listing" : "Submit for Approval"}
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => router.back()}
          className="h-11 rounded-xl border-brand-border bg-white px-6 text-sm font-bold"
        >
          Cancel
        </Button>
      </div>
    </form>
  );
}
