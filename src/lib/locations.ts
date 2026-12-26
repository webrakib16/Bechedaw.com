"use client";

import { useSyncExternalStore } from "react";

export const ALL_LOCATIONS = "all";

/** Major cities/districts offered in the navbar location selector. */
export const SEARCH_LOCATIONS = [
  "Dhaka",
  "Chattogram",
  "Rajshahi",
  "Khulna",
  "Sylhet",
  "Barishal",
  "Rangpur",
  "Mymensingh",
  "Gazipur",
  "Narayanganj",
  "Cumilla",
  "Cox's Bazar",
  "Bogura",
  "Jashore",
] as const;

const STORAGE_KEY = "bechedaw_search_location";
const CHANGE_EVENT = "bechedaw:search-location-change";

function normalizeLocation(value: string | null): string {
  if (!value || value === ALL_LOCATIONS) return ALL_LOCATIONS;
  return (SEARCH_LOCATIONS as readonly string[]).includes(value)
    ? value
    : ALL_LOCATIONS;
}

function subscribe(onStoreChange: () => void) {
  if (typeof window === "undefined") return () => {};
  const onStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY) onStoreChange();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(CHANGE_EVENT, onStoreChange);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(CHANGE_EVENT, onStoreChange);
  };
}

function getSnapshot() {
  try {
    return normalizeLocation(window.localStorage.getItem(STORAGE_KEY));
  } catch {
    return ALL_LOCATIONS;
  }
}

function getServerSnapshot() {
  return ALL_LOCATIONS;
}

export function setSearchLocation(location: string) {
  const next = normalizeLocation(location);
  try {
    window.localStorage.setItem(STORAGE_KEY, next);
  } catch {
    // Ignore storage failures (private mode, blocked storage, etc.).
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

/** Shared, persisted search-bar location state (safe for SSR/hydration). */
export function useSearchLocation(): [string, (location: string) => void] {
  const location = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot
  );
  return [location, setSearchLocation];
}
