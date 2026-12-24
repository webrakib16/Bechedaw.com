"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/providers/AuthProvider";
import { Spinner } from "@/components/ui/spinner";
import { getSignInHref } from "@/lib/redirect";

type RequireAuthProps = {
  children: ReactNode;
  /** Internal path to return to after the user logs in or registers. */
  returnTo?: string;
};

/**
 * Protects a client-rendered page or section for any authenticated role.
 * Children are not mounted until the session is verified, so protected data
 * fetches never run for guests. Guests are redirected to /sign-in with a
 * validated `next` return path, where registration is also available.
 */
export default function RequireAuth({
  children,
  returnTo,
}: RequireAuthProps) {
  const router = useRouter();
  const { user, loading } = useAuth();

  useEffect(() => {
    if (loading || user) return;
    router.replace(getSignInHref(returnTo));
  }, [loading, user, returnTo, router]);

  if (loading || !user) {
    return (
      <div className="flex min-h-screen flex-1 flex-col items-center justify-center gap-3 bg-background px-5 text-center">
        <Spinner className="size-7 text-brand-brown-dark" />
        <p className="text-sm font-medium text-muted-foreground">
          {loading
            ? "Checking your session..."
            : "Login required. Redirecting to login..."}
        </p>
        {!loading ? (
          <button
            type="button"
            onClick={() => router.replace(getSignInHref(returnTo))}
            className="text-sm font-bold text-brand-brown-dark underline-offset-2 hover:underline"
          >
            Continue to Login
          </button>
        ) : null}
      </div>
    );
  }

  return <>{children}</>;
}
