"use client";

import { useEffect, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Clock, ShieldAlert } from "lucide-react";
import { useAuth } from "@/components/providers/AuthProvider";
import { getSignInHref } from "@/lib/redirect";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";
import type { UserRole } from "@/types";

type RoleGuardProps = {
  allowedRoles: UserRole[];
  requireSellerApproved?: boolean;
  children: ReactNode;
};

/**
 * Protects private routes on the client using AuthProvider state.
 * - Shows a loading spinner while checking session (prevents false redirects on refresh).
 * - Sends guests to /sign-in and wrong roles to /unauthorized.
 * - Shows a status page to pending/rejected sellers on /dashboard/seller.
 */
export default function RoleGuard({
  allowedRoles,
  requireSellerApproved = false,
  children,
}: RoleGuardProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, loading } = useAuth();

  useEffect(() => {
    if (loading) return;

    if (!user) {
      router.replace(getSignInHref(pathname));
      return;
    }

    if (!allowedRoles.includes(user.role)) {
      router.replace("/unauthorized");
    }
  }, [user, loading, allowedRoles, pathname, router]);

  if (loading || !user || !allowedRoles.includes(user.role)) {
    return (
      <div className="flex min-h-screen flex-1 flex-col items-center justify-center gap-3 bg-background px-5 text-center">
        <Spinner className="size-7 text-brand-brown-dark" />
        <p className="text-sm font-medium text-muted-foreground">
          Checking your session...
        </p>
      </div>
    );
  }

  // Pending / rejected sellers cannot access the full seller dashboard yet
  if (
    requireSellerApproved &&
    user.role === "seller" &&
    !user.isSellerApproved
  ) {
    const isRejected = user.sellerStatus === "rejected";

    return (
      <div className="flex min-h-screen flex-1 items-center justify-center bg-background px-5 py-16">
        <Card className="w-full max-w-lg rounded-3xl border border-brand-border/80 bg-white py-0 text-center ring-0 shadow-[0_24px_50px_-36px_rgba(111,53,7,0.45)]">
          <CardHeader className="px-6 pt-10 sm:px-10">
            <span
              className={`mx-auto grid size-16 place-items-center rounded-2xl ${
                isRejected
                  ? "bg-red-50 text-red-600"
                  : "bg-amber-50 text-amber-700"
              }`}
            >
              {isRejected ? (
                <ShieldAlert aria-hidden="true" className="size-8" />
              ) : (
                <Clock aria-hidden="true" className="size-8" />
              )}
            </span>
            <CardTitle className="mt-5 font-sans text-2xl font-extrabold tracking-[-0.03em] text-foreground sm:text-3xl">
              {isRejected
                ? "Seller Application Rejected"
                : "Account Pending Approval"}
            </CardTitle>
            <CardDescription className="mt-2 text-sm leading-relaxed text-muted-foreground">
              {isRejected
                ? "Your seller application was not approved at this time. Please contact support or review your business details."
                : "Thanks for registering as a seller! Your account is currently under admin review. You will get full access to listings and sales once approved."}
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col justify-center gap-3 px-6 pb-10 pt-4 sm:flex-row sm:px-10">
            <Button
              asChild
              className="h-11 rounded-xl bg-brand-brown-dark px-6 text-sm font-bold text-white hover:bg-[#5c2c06]"
            >
              <Link href="/">Back to Marketplace</Link>
            </Button>
            <Button
              asChild
              variant="outline"
              className="h-11 rounded-xl border-brand-border bg-white px-6 text-sm font-bold"
            >
              <Link href="/contact">Contact Support</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return <>{children}</>;
}
