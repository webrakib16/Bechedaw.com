const AUTH_ROUTES = ["/sign-in", "/sign-up", "/forgot-password"] as const;

/**
 * Validate a user-supplied post-login redirect target.
 * Only same-origin, relative paths are allowed and auth pages are rejected
 * to prevent open redirects and redirect loops.
 */
export function getSafeRedirectPath(
  value: string | string[] | null | undefined
): string | null {
  const raw = Array.isArray(value) ? value[0] : value;
  if (!raw) return null;

  const trimmed = raw.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//")) return null;
  if (/[\r\n\t]/.test(trimmed)) return null;

  try {
    const base = "http://bechedaw.local";
    const url = new URL(trimmed, base);
    if (url.origin !== base) return null;

    const normalized = `${url.pathname}${url.search}${url.hash}`;
    const pathname = url.pathname.replace(/\/+$/, "") || "/";
    const isAuthRoute = AUTH_ROUTES.some(
      (route) => pathname === route || pathname.startsWith(`${route}/`)
    );
    return isAuthRoute ? null : normalized;
  } catch {
    return null;
  }
}

export function getSignInHref(returnTo?: string | string[] | null): string {
  const safe = getSafeRedirectPath(returnTo);
  return safe ? `/sign-in?next=${encodeURIComponent(safe)}` : "/sign-in";
}

export function getSignUpHref(
  returnTo?: string | string[] | null,
  options?: { role?: "user" | "seller" }
): string {
  const safe = getSafeRedirectPath(returnTo);
  const params = new URLSearchParams();
  if (safe) params.set("next", safe);
  if (options?.role) params.set("role", options.role);
  const query = params.toString();
  return query ? `/sign-up?${query}` : "/sign-up";
}

export function getDashboardOrdersHref(role?: string | null): string {
  if (role === "seller") return "/dashboard/seller/purchases";
  if (role === "admin") return "/dashboard/admin/orders";
  return "/dashboard/user/orders";
}
