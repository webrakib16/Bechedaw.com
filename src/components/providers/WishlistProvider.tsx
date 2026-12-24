"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import { toast } from "sonner";
import { useAuth } from "@/components/providers/AuthProvider";
import { ApiError, apiFetch } from "@/lib/api";
import { getSignInHref } from "@/lib/redirect";
import { mapListing, type RawListing } from "@/services/apiProvider";
import type { ListingWithDetails } from "@/types";

export type WishlistEntry = {
  favoriteId: string;
  listingId: string;
  listing: ListingWithDetails;
  createdAt: string;
};

type RawFavorite = {
  favoriteId?: string;
  createdAt?: string;
  listingId?: string;
  listing?: RawListing | null;
};

type WishlistResponse = {
  items?: RawFavorite[];
};

type WishlistContextValue = {
  favorites: WishlistEntry[];
  count: number;
  loading: boolean;
  isFavorite: (listingId: string) => boolean;
  toggleFavorite: (listing: ListingWithDetails) => Promise<boolean>;
  refresh: () => void;
};

const WishlistContext = createContext<WishlistContextValue | null>(null);
const EMPTY_WISHLIST: WishlistEntry[] = [];

function mapFavorite(raw: RawFavorite): WishlistEntry | null {
  if (!raw.listing) return null;
  const listing = mapListing(raw.listing);
  if (!listing.id) return null;
  return {
    favoriteId: raw.favoriteId ?? "",
    listingId: listing.id,
    listing,
    createdAt: raw.createdAt ?? new Date().toISOString(),
  };
}

export function WishlistProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  const [state, setState] = useState<{
    userId: string | null;
    entries: WishlistEntry[];
    loaded: boolean;
  }>({ userId: null, entries: [], loaded: false });
  const [refreshKey, setRefreshKey] = useState(0);

  const userId = user?.id ?? null;

  useEffect(() => {
    if (!userId) return;
    let active = true;

    apiFetch<WishlistResponse>("/favorites?limit=100")
      .then((res) => {
        if (!active) return;
        const entries = (res.data.items ?? [])
          .map(mapFavorite)
          .filter((entry): entry is WishlistEntry => entry !== null);
        setState({ userId, entries, loaded: true });
      })
      .catch((error) => {
        if (!active) return;
        setState({ userId, entries: [], loaded: true });
        if (error instanceof ApiError && error.status === 401) return;
        toast.error(
          error instanceof Error
            ? error.message
            : "Could not load your wishlist."
        );
      });

    return () => {
      active = false;
    };
  }, [userId, refreshKey]);

  const favorites = useMemo(
    () =>
      userId && state.userId === userId ? state.entries : EMPTY_WISHLIST,
    [userId, state.userId, state.entries]
  );
  const loading =
    Boolean(userId) && (state.userId !== userId || !state.loaded);

  const refresh = useCallback(() => {
    setRefreshKey((key) => key + 1);
  }, []);

  const isFavorite = useCallback(
    (listingId: string) =>
      favorites.some((entry) => entry.listingId === listingId),
    [favorites]
  );

  const toggleFavorite = useCallback(
    async (listing: ListingWithDetails) => {
      if (!user) {
        toast.error("Please log in to add items to your wishlist.");
        const returnTo =
          typeof window !== "undefined"
            ? `${window.location.pathname}${window.location.search}`
            : pathname;
        router.push(getSignInHref(returnTo));
        return false;
      }

      try {
        const res = await apiFetch<{ favorited: boolean }>(
          "/favorites/toggle",
          {
            method: "POST",
            body: { listingId: listing.id },
          }
        );
        const favorited = Boolean(res.data?.favorited);

        setState((prev) => {
          const base = prev.userId === user.id ? prev.entries : [];
          const entries = favorited
            ? base.some((entry) => entry.listingId === listing.id)
              ? base
              : [
                  {
                    favoriteId: "",
                    listingId: listing.id,
                    listing,
                    createdAt: new Date().toISOString(),
                  },
                  ...base,
                ]
            : base.filter((entry) => entry.listingId !== listing.id);
          return { userId: user.id, entries, loaded: true };
        });

        toast.success(
          favorited
            ? `Added "${listing.title}" to wishlist.`
            : `Removed "${listing.title}" from wishlist.`
        );
        return favorited;
      } catch (error) {
        if (error instanceof ApiError && error.status === 401) {
          toast.error("Your session expired. Please log in again.");
          const returnTo =
            typeof window !== "undefined"
              ? `${window.location.pathname}${window.location.search}`
              : pathname;
          router.push(getSignInHref(returnTo));
          return false;
        }
        toast.error(
          error instanceof Error
            ? error.message
            : "Could not update wishlist."
        );
        return false;
      }
    },
    [user, router, pathname]
  );

  return (
    <WishlistContext.Provider
      value={{
        favorites,
        count: favorites.length,
        loading,
        isFavorite,
        toggleFavorite,
        refresh,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) {
    throw new Error("useWishlist must be used inside <WishlistProvider>.");
  }
  return ctx;
}
