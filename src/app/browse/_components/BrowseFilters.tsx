"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  ChevronDown,
  MapPin,
  RotateCcw,
  Search,
  SlidersHorizontal,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { formatPrice } from "@/lib/format";
import type { Category } from "@/types";

type BrowseFiltersProps = {
  categories: Category[];
  locations: string[];
  targetPath?: string;
  initialValues?: {
    q?: string;
    category?: string;
    condition?: string;
    location?: string;
    minPrice?: string;
    maxPrice?: string;
    sort?: string;
  };
};

const CONDITIONS = [
  { value: "all", label: "All" },
  { value: "new", label: "New" },
  { value: "like-new", label: "Like New" },
  { value: "used", label: "Used" },
  { value: "refurbished", label: "Refurbished" },
] as const;

const MIN_LIMIT = 0;
const MAX_LIMIT = 100000;
const PRICE_STEP = 500;

const PRICE_PRESETS = [
  { label: "Under 5k", min: "", max: "5000" },
  { label: "5k – 20k", min: "5000", max: "20000" },
  { label: "20k – 50k", min: "20000", max: "50000" },
  { label: "50k+", min: "50000", max: "" },
] as const;

const selectClass =
  "h-10 w-full cursor-pointer appearance-none rounded-xl border border-brand-border bg-brand-cream/40 pl-3.5 pr-9 text-sm font-medium text-foreground transition-colors hover:border-brand-brown/45 focus-visible:border-brand-brown focus-visible:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange/20";

export default function BrowseFilters({
  categories,
  locations,
  targetPath = "/browse",
  initialValues = {},
}: BrowseFiltersProps) {
  const router = useRouter();
  const [q, setQ] = useState(initialValues.q ?? "");
  const [category, setCategory] = useState(initialValues.category ?? "all");
  const [condition, setCondition] = useState(initialValues.condition ?? "all");
  const [location, setLocation] = useState(initialValues.location ?? "all");
  const [minPrice, setMinPrice] = useState(initialValues.minPrice ?? "");
  const [maxPrice, setMaxPrice] = useState(initialValues.maxPrice ?? "");
  const locationOptions =
    initialValues.location &&
    initialValues.location !== "all" &&
    !locations.includes(initialValues.location)
      ? [initialValues.location, ...locations]
      : locations;

  const activeCount = [
    q.trim() !== "",
    category !== "all",
    condition !== "all",
    location !== "all",
    minPrice.trim() !== "",
    maxPrice.trim() !== "",
  ].filter(Boolean).length;

  function applyFilters(event?: FormEvent) {
    event?.preventDefault();
    const params = new URLSearchParams();
    if (q.trim()) params.set("q", q.trim());
    if (category && category !== "all") params.set("category", category);
    if (condition && condition !== "all") params.set("condition", condition);
    if (location && location !== "all") params.set("location", location);
    if (minPrice.trim()) params.set("minPrice", minPrice.trim());
    if (maxPrice.trim()) params.set("maxPrice", maxPrice.trim());
    if (initialValues.sort && initialValues.sort !== "newest") {
      params.set("sort", initialValues.sort);
    }
    params.set("page", "1");

    const qs = params.toString();
    router.push(qs ? `${targetPath}?${qs}` : targetPath);
  }

  function handleReset() {
    setQ("");
    setCategory("all");
    setCondition("all");
    setLocation("all");
    setMinPrice("");
    setMaxPrice("");
    router.push(targetPath);
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-brand-border/80 bg-white shadow-[0_18px_40px_-30px_rgba(111,53,7,0.38)]">
      {/* Header */}
      <div className="flex items-center justify-between gap-2 border-b border-brand-border/70 bg-brand-cream/70 px-5 py-3.5">
        <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.12em] text-brand-brown-dark">
          <SlidersHorizontal
            aria-hidden="true"
            className="size-4 text-brand-orange"
          />
          <span>Filters</span>
          {activeCount > 0 ? (
            <span className="grid size-5 place-items-center rounded-full bg-brand-brown-dark text-[0.65rem] font-bold text-white">
              {activeCount}
            </span>
          ) : null}
        </div>

        <button
          type="button"
          onClick={handleReset}
          className="inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold text-muted-foreground transition-colors hover:bg-white hover:text-brand-brown-dark"
        >
          <RotateCcw aria-hidden="true" className="size-3" />
          Reset
        </button>
      </div>

      {/* Form Body */}
      <form onSubmit={applyFilters} className="divide-y divide-brand-border/60">
        {/* Search Keyword */}
        <div className="p-5">
          <label
            htmlFor="filter-q"
            className="mb-2 block text-xs font-bold text-foreground"
          >
            Search Keyword
          </label>
          <div className="relative">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              id="filter-q"
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Product, brand, keyword..."
              className="h-10 rounded-xl border-brand-border bg-brand-cream/40 pl-10 text-sm transition-colors focus-visible:bg-white"
            />
          </div>
        </div>

        {/* Category */}
        <div className="p-5">
          <label
            htmlFor="filter-category"
            className="mb-2 block text-xs font-bold text-foreground"
          >
            Category
          </label>
          <div className="relative">
            <select
              id="filter-category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className={selectClass}
            >
              <option value="all">All Categories</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.slug}>
                  {cat.name}
                </option>
              ))}
            </select>
            <ChevronDown
              aria-hidden="true"
              className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            />
          </div>
        </div>

        {/* Price Range (under Category) */}
        <div className="p-5">
          <div className="mb-4 flex items-center justify-between gap-2">
            <p className="text-xs font-bold text-foreground">Price Range</p>
            <span className="rounded-full border border-brand-border/80 bg-brand-cream px-2.5 py-1 text-[0.68rem] font-bold leading-none tabular-nums text-brand-brown-dark">
              {formatPrice(minPrice ? Number(minPrice) : MIN_LIMIT)} –{" "}
              {maxPrice
                ? formatPrice(Number(maxPrice))
                : `${formatPrice(MAX_LIMIT)}+`}
            </span>
          </div>

          <div className="px-1 py-2">
            <Slider
              min={MIN_LIMIT}
              max={MAX_LIMIT}
              step={PRICE_STEP}
              value={[
                Math.min(
                  MAX_LIMIT,
                  Math.max(MIN_LIMIT, minPrice ? Number(minPrice) : MIN_LIMIT)
                ),
                Math.min(
                  MAX_LIMIT,
                  Math.max(MIN_LIMIT, maxPrice ? Number(maxPrice) : MAX_LIMIT)
                ),
              ]}
              onValueChange={([nextMin, nextMax]) => {
                setMinPrice(nextMin > MIN_LIMIT ? String(nextMin) : "");
                setMaxPrice(nextMax < MAX_LIMIT ? String(nextMax) : "");
              }}
              aria-label="Filter by price range"
            />
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2.5">
            <div>
              <label
                htmlFor="filter-min"
                className="mb-1.5 block text-[0.65rem] font-semibold uppercase tracking-[0.06em] text-muted-foreground"
              >
                Min (BDT)
              </label>
              <Input
                id="filter-min"
                type="number"
                min={0}
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
                placeholder="0"
                aria-label="Minimum price in BDT"
                className="h-9 rounded-xl border-brand-border bg-brand-cream/40 px-3 text-xs font-semibold tabular-nums transition-colors focus-visible:bg-white"
              />
            </div>
            <div>
              <label
                htmlFor="filter-max"
                className="mb-1.5 block text-[0.65rem] font-semibold uppercase tracking-[0.06em] text-muted-foreground"
              >
                Max (BDT)
              </label>
              <Input
                id="filter-max"
                type="number"
                min={0}
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                placeholder="100,000+"
                aria-label="Maximum price in BDT"
                className="h-9 rounded-xl border-brand-border bg-brand-cream/40 px-3 text-xs font-semibold tabular-nums transition-colors focus-visible:bg-white"
              />
            </div>
          </div>

          <div className="mt-3.5 grid grid-cols-2 gap-2">
            {PRICE_PRESETS.map((preset) => {
              const active = minPrice === preset.min && maxPrice === preset.max;
              return (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => {
                    setMinPrice(preset.min);
                    setMaxPrice(preset.max);
                  }}
                  className={`cursor-pointer rounded-xl border px-2.5 py-2 text-[0.7rem] font-bold leading-none tabular-nums transition-all duration-150 ${
                    active
                      ? "border-brand-brown-dark bg-brand-brown-dark text-white shadow-xs"
                      : "border-brand-border/80 bg-white text-foreground/75 hover:border-brand-brown/40 hover:bg-brand-cream/70 hover:text-brand-brown-dark"
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Condition Pills */}
        <div className="p-5">
          <p className="mb-2.5 text-xs font-bold text-foreground">Condition</p>
          <div className="flex flex-wrap gap-2">
            {CONDITIONS.map((item) => {
              const selected = condition === item.value;
              return (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => setCondition(item.value)}
                  className={`cursor-pointer rounded-full border px-3 py-1.5 text-xs font-bold leading-none transition-all duration-150 ${
                    selected
                      ? "border-brand-brown-dark bg-brand-brown-dark text-white shadow-xs"
                      : "border-brand-border bg-white text-foreground/75 hover:border-brand-brown/40 hover:bg-brand-cream/60 hover:text-brand-brown-dark"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Location */}
        <div className="p-5">
          <label
            htmlFor="filter-location"
            className="mb-2 inline-flex items-center gap-1.5 text-xs font-bold text-foreground"
          >
            <MapPin aria-hidden="true" className="size-3.5 text-brand-orange" />
            Location
          </label>
          <div className="relative">
            <select
              id="filter-location"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className={selectClass}
            >
              <option value="all">All Locations</option>
              {locationOptions.map((loc) => (
                <option key={loc} value={loc}>
                  {loc}
                </option>
              ))}
            </select>
            <ChevronDown
              aria-hidden="true"
              className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            />
          </div>
        </div>

        {/* Submit */}
        <div className="bg-brand-cream/40 p-5">
          <Button
            type="submit"
            className="h-11 w-full cursor-pointer rounded-xl bg-brand-brown-dark text-sm font-bold text-white shadow-[0_12px_24px_-14px_rgba(111,53,7,0.8)] transition-all hover:bg-[#5c2c06]"
          >
            Apply Filters
          </Button>
        </div>
      </form>
    </div>
  );
}
