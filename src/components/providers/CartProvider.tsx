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

export type CartEntry = {
  listingId: string;
  quantity: number;
  listing: ListingWithDetails;
  createdAt: string;
};

type RawCartItem = {
  listingId?: string;
  quantity?: number;
  createdAt?: string;
  listing?: RawListing | null;
};

type CartResponse = {
  items?: RawCartItem[];
  summary?: { itemCount: number; subtotal: number };
};

type CartContextValue = {
  items: CartEntry[];
  count: number;
  subtotal: number;
  loading: boolean;
  isInCart: (listingId: string) => boolean;
  addToCart: (listing: ListingWithDetails) => Promise<boolean>;
  removeFromCart: (listingId: string) => Promise<void>;
  clearCart: () => Promise<void>;
  refresh: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);
const EMPTY_CART: CartEntry[] = [];

function mapCartItem(raw: RawCartItem): CartEntry | null {
  if (!raw.listing) return null;
  const listing = mapListing(raw.listing);
  if (!listing.id) return null;
  return {
    listingId: listing.id,
    quantity: raw.quantity ?? 1,
    listing,
    createdAt: raw.createdAt ?? new Date().toISOString(),
  };
}

function mapCartResponse(data: CartResponse): CartEntry[] {
  return (data.items ?? [])
    .map(mapCartItem)
    .filter((entry): entry is CartEntry => entry !== null);
}

export function CartProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  const [state, setState] = useState<{
    userId: string | null;
    entries: CartEntry[];
    loaded: boolean;
  }>({ userId: null, entries: [], loaded: false });
  const [refreshKey, setRefreshKey] = useState(0);

  const userId = user?.id ?? null;

  useEffect(() => {
    if (!userId) return;
    let active = true;

    apiFetch<CartResponse>("/cart")
      .then((res) => {
        if (!active) return;
        setState({
          userId,
          entries: mapCartResponse(res.data),
          loaded: true,
        });
      })
      .catch((error) => {
        if (!active) return;
        setState({ userId, entries: [], loaded: true });
        if (error instanceof ApiError && error.status === 401) return;
        toast.error(
          error instanceof Error ? error.message : "Could not load your cart."
        );
      });

    return () => {
      active = false;
    };
  }, [userId, refreshKey]);

  const items = useMemo(
    () => (userId && state.userId === userId ? state.entries : EMPTY_CART),
    [userId, state.userId, state.entries]
  );
  const loading =
    Boolean(userId) && (state.userId !== userId || !state.loaded);

  const refresh = useCallback(() => {
    setRefreshKey((key) => key + 1);
  }, []);

  const isInCart = useCallback(
    (listingId: string) => items.some((entry) => entry.listingId === listingId),
    [items]
  );

  const navigateToSignIn = useCallback(() => {
    const returnTo =
      typeof window !== "undefined"
        ? `${window.location.pathname}${window.location.search}`
        : pathname;
    router.push(getSignInHref(returnTo));
  }, [router, pathname]);

  const addToCart = useCallback(
    async (listing: ListingWithDetails) => {
      if (!user) {
        toast.error("Please log in to add items to your cart.");
        navigateToSignIn();
        return false;
      }

      try {
        const res = await apiFetch<CartResponse>("/cart", {
          method: "POST",
          body: { listingId: listing.id },
        });
        setState({
          userId: user.id,
          entries: mapCartResponse(res.data),
          loaded: true,
        });
        toast.success(res.message || `Added "${listing.title}" to cart.`);
        return true;
      } catch (error) {
        if (error instanceof ApiError && error.status === 401) {
          toast.error("Your session expired. Please log in again.");
          navigateToSignIn();
          return false;
        }
        toast.error(
          error instanceof Error ? error.message : "Could not add to cart."
        );
        return false;
      }
    },
    [user, navigateToSignIn]
  );

  const removeFromCart = useCallback(
    async (listingId: string) => {
      if (!user) {
        navigateToSignIn();
        return;
      }

      try {
        const res = await apiFetch<CartResponse>(
          `/cart/${encodeURIComponent(listingId)}`,
          { method: "DELETE" }
        );
        setState({
          userId: user.id,
          entries: mapCartResponse(res.data),
          loaded: true,
        });
        toast.success(res.message || "Removed from cart.");
      } catch (error) {
        if (error instanceof ApiError && error.status === 401) {
          toast.error("Your session expired. Please log in again.");
          navigateToSignIn();
          return;
        }
        toast.error(
          error instanceof Error ? error.message : "Could not remove from cart."
        );
      }
    },
    [user, navigateToSignIn]
  );

  const clearCart = useCallback(async () => {
    if (!user) {
      navigateToSignIn();
      return;
    }

    try {
      const res = await apiFetch<CartResponse>("/cart", {
        method: "DELETE",
      });
      setState({
        userId: user.id,
        entries: mapCartResponse(res.data),
        loaded: true,
      });
      toast.success(res.message || "Cart cleared.");
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        toast.error("Your session expired. Please log in again.");
        navigateToSignIn();
        return;
      }
      toast.error(
        error instanceof Error ? error.message : "Could not clear cart."
      );
    }
  }, [user, navigateToSignIn]);

  const subtotal = items.reduce(
    (total, entry) => total + entry.listing.price * entry.quantity,
    0
  );

  return (
    <CartContext.Provider
      value={{
        items,
        count: items.length,
        subtotal,
        loading,
        isInCart,
        addToCart,
        removeFromCart,
        clearCart,
        refresh,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used inside <CartProvider>.");
  }
  return ctx;
}
