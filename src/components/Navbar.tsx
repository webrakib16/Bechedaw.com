"use client";

import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ChevronDown,
  Heart,
  LayoutDashboard,
  LogOut,
  MapPin,
  Menu,
  Package,
  Search,
  Settings,
  ShoppingCart,
  Store,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useAuth } from "@/components/providers/AuthProvider";
import { useCart } from "@/components/providers/CartProvider";
import { useWishlist } from "@/components/providers/WishlistProvider";
import { API_URL } from "@/lib/api";
import {
  ALL_LOCATIONS,
  SEARCH_LOCATIONS,
  useSearchLocation,
} from "@/lib/locations";
import { cn } from "@/lib/utils";

export type NavbarUserRole = "user" | "seller" | "admin";

export type NavbarUser = {
  name: string;
  email?: string;
  role: NavbarUserRole;
  /** Profile image URL. Fallback shows the user's initials. */
  image?: string | null;
};

type NavbarProps = {
  /** Pass the authenticated user to override AuthProvider; omit to read live auth.  */
  user?: NavbarUser | null;
  /** Optional sign-out handler (defaults to AuthProvider logout + redirect to /sign-in). */
  onLogout?: () => void | Promise<void>;
};

const navLinks = [
  { label: "Home", href: "/" },
  { label: "Browse Listings", href: "/browse" },
  { label: "Categories", href: "/categories" },
  { label: "About Us", href: "/about" },
  { label: "Contact", href: "/contact" },
] as const;

type NavCategory = {
  label: string;
  slug: string;
};

const dashboardHrefByRole: Record<NavbarUserRole, string> = {
  admin: "/dashboard/admin",
  seller: "/dashboard/seller",
  user: "/dashboard/user",
};

const ordersHrefByRole: Record<NavbarUserRole, string> = {
  admin: "/dashboard/admin/orders",
  seller: "/dashboard/seller/purchases",
  user: "/dashboard/user/orders",
};

const profileHrefByRole: Record<NavbarUserRole, string> = {
  admin: "/dashboard/admin",
  seller: "/dashboard/seller/profile",
  user: "/dashboard/user/profile",
};

function getInitials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "U";
  return parts
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

function UserAvatar({
  user,
  className,
}: {
  user: NavbarUser;
  className?: string;
}) {
  if (user.image) {
    return (
      <span
        aria-hidden="true"
        className={cn(
          "shrink-0 rounded-full bg-cover bg-center ring-1 ring-brand-border",
          className
        )}
        style={{ backgroundImage: `url("${user.image}")` }}
      />
    );
  }

  return (
    <span
      aria-hidden="true"
      className={cn(
        "grid shrink-0 place-items-center rounded-full bg-[#f4e3cd] text-[0.7rem] font-bold text-brand-brown-dark ring-1 ring-brand-border",
        className
      )}
    >
      {getInitials(user.name)}
    </span>
  );
}

function Logo({ onClick }: { onClick?: () => void }) {
  return (
    <Link
      href="/"
      onClick={onClick}
      aria-label="Bechedaw.com home"
      className="inline-flex shrink-0 items-center gap-1.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange"
    >
      <Image
        src="/images/bechedaw-logo.png"
        alt=""
        width={1006}
        height={1112}
        priority
        className="h-9 w-auto object-contain sm:h-10 xl:h-11"
      />
      <span className="font-sans text-[1.35rem] font-extrabold leading-none tracking-[-0.04em] text-brand-brown-dark sm:text-[1.5rem] xl:text-[1.6rem]">
        Bechedaw<span className="text-brand-orange">.com</span>
      </span>
    </Link>
  );
}

function SearchForm({
  className,
  onSubmitted,
}: {
  className?: string;
  onSubmitted?: () => void;
}) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [location, setLocation] = useSearchLocation();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = query.trim();
    const params = new URLSearchParams();
    if (trimmed) params.set("q", trimmed);
    if (location !== ALL_LOCATIONS) params.set("location", location);
    const queryString = params.toString();
    onSubmitted?.();
    router.push(queryString ? `/browse?${queryString}` : "/browse");
  }

  return (
    <form
      role="search"
      onSubmit={handleSubmit}
      className={cn(
        "group relative flex h-11 items-center overflow-hidden rounded-full border border-brand-border/90 bg-white pl-0 pr-0 shadow-[0_6px_20px_-14px_rgba(36,27,22,0.22)] transition-all focus-within:border-brand-brown/50 focus-within:shadow-[0_10px_24px_-14px_rgba(111,53,7,0.3)] focus-within:ring-2 focus-within:ring-brand-orange/15",
        className
      )}
    >
      <div className="relative flex h-full shrink-0 items-center">
        <MapPin
          aria-hidden="true"
          className="pointer-events-none absolute left-4 size-4 text-brand-brown-dark"
          strokeWidth={2}
        />
        <select
          aria-label="Filter search by location"
          value={location}
          onChange={(event) => setLocation(event.target.value)}
          className="h-full w-[8.5rem] cursor-pointer appearance-none truncate rounded-l-full border-0 bg-transparent pl-9 pr-7 text-xs font-bold text-brand-brown-dark outline-none transition-colors hover:bg-brand-cream/60 focus-visible:bg-brand-cream/60 sm:w-40 sm:text-sm"
        >
          <option value={ALL_LOCATIONS}>All Locations</option>
          {SEARCH_LOCATIONS.map((loc) => (
            <option key={loc} value={loc}>
              {loc}
            </option>
          ))}
        </select>
        <ChevronDown
          aria-hidden="true"
          className="pointer-events-none absolute right-2.5 size-3.5 text-brand-brown-dark"
          strokeWidth={2.2}
        />
        <span
          aria-hidden="true"
          className="h-5 w-px shrink-0 bg-brand-border"
        />
      </div>
      <Input
        type="search"
        name="q"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Search products, brands and more..."
        aria-label="Search products, brands and more"
        className="h-full min-w-0 flex-1 border-0 bg-transparent px-3 pr-2 text-sm text-foreground shadow-none placeholder:text-muted-foreground/75 focus-visible:border-0 focus-visible:ring-0"
      />
      <Button
        type="submit"
        size="icon"
        aria-label="Search listings"
        className="h-full w-14 shrink-0 rounded-full bg-brand-brown-dark text-white transition-colors hover:bg-[#5c2c06] focus-visible:ring-brand-orange"
      >
        <Search aria-hidden="true" className="size-4.5" strokeWidth={2.4} />
      </Button>
    </form>
  );
}

function AccountMenuContent({
  user,
  accountLinks,
  onSelectLink,
  onLogout,
}: {
  user: NavbarUser;
  accountLinks: { label: string; href: string; icon: ReactNode }[];
  onSelectLink?: () => void;
  onLogout: () => void;
}) {
  return (
    <>
      <div className="flex items-center gap-2.5 rounded-xl px-3 py-2">
        <UserAvatar user={user} className="size-9" />
        <span className="min-w-0">
          <span className="block truncate text-sm font-bold text-foreground">
            {user.name}
          </span>
          <span className="block truncate text-xs text-muted-foreground">
            {user.email ?? `${user.role} account`}
          </span>
        </span>
      </div>
      <DropdownMenuSeparator className="my-1 bg-brand-border/70" />
      {accountLinks.map((item) => (
        <DropdownMenuItem
          key={`${item.label}-${item.href}`}
          asChild
          className="gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-foreground/85 focus:bg-secondary focus:text-foreground"
        >
          <Link href={item.href} onClick={onSelectLink}>
            {item.icon}
            {item.label}
          </Link>
        </DropdownMenuItem>
      ))}
      <DropdownMenuSeparator className="my-1 bg-brand-border/70" />
      <DropdownMenuItem
        variant="destructive"
        onSelect={onLogout}
        className="gap-2.5 rounded-xl px-3 py-2.5 text-sm font-bold focus:bg-red-50"
      >
        <LogOut aria-hidden="true" className="size-4" />
        Logout
      </DropdownMenuItem>
    </>
  );
}

export default function Navbar({ user: userProp, onLogout }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [categories, setCategories] = useState<NavCategory[]>([]);
  const pathname = usePathname();
  const router = useRouter();
  const { user: authUser, logout } = useAuth();
  const { count: wishlistCount } = useWishlist();
  const { count: cartCount } = useCart();

  useEffect(() => {
    let active = true;
    fetch(`${API_URL}/categories?isActive=true&limit=20`)
      .then((res) => (res.ok ? res.json() : null))
      .then((json: { success?: boolean; data?: { items?: { name: string; slug: string }[] } } | null) => {
        if (!active || !json?.success || !Array.isArray(json.data?.items)) return;
        setCategories(
          json.data.items.map((item) => ({
            label: item.name,
            slug: item.slug,
          }))
        );
      })
      .catch(() => {
        // Leave empty if backend is unreachable
      });
    return () => {
      active = false;
    };
  }, []);

  const user: NavbarUser | null =
    userProp !== undefined
      ? userProp
      : authUser
        ? {
            name: authUser.name,
            email: authUser.email,
            role: authUser.role,
            image: authUser.profileImage,
          }
        : null;

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  async function handleLogout() {
    setMobileOpen(false);
    if (onLogout) {
      await onLogout();
    } else {
      await logout();
    }
    router.push("/sign-in");
  }

  const accountLinks = user
    ? [
        {
          label: "Dashboard",
          href: dashboardHrefByRole[user.role],
          icon: <LayoutDashboard aria-hidden="true" className="size-4" />,
        },
        ...(user.role === "seller"
          ? [
              {
                label: "My Listings",
                href: "/dashboard/seller/listings",
                icon: <Store aria-hidden="true" className="size-4" />,
              },
            ]
          : []),
        {
          label: "My Orders",
          href: ordersHrefByRole[user.role],
          icon: <Package aria-hidden="true" className="size-4" />,
        },
        {
          label: "Profile Settings",
          href: profileHrefByRole[user.role],
          icon: <Settings aria-hidden="true" className="size-4" />,
        },
      ]
    : [];

  return (
    <header className="sticky top-0 z-50 w-full bg-white/95 shadow-[0_1px_0_rgba(232,221,208,0.85)] backdrop-blur-md">
      {/* Top Tier: Logo | Search Bar | Auth Buttons (or Account, Wishlist, Cart) */}
      <div className="mx-auto flex h-[4.5rem] w-full max-w-[1600px] items-center justify-between gap-4 px-5 sm:px-6 md:px-8 lg:px-12 xl:h-[4.75rem] 2xl:px-16">
        <Logo />

        {/* Centered Pill Search Bar (Desktop / Tablet) */}
        <SearchForm className="hidden max-w-xl flex-1 md:flex" />

        {/* Right Actions */}
        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          {user ? (
            <div className="hidden items-center xl:flex">
              <div className="flex items-center gap-5">
                <Link
                  href="/wishlist"
                  className="flex flex-col items-center gap-1 rounded-xl px-1.5 py-1 text-foreground/85 transition-colors hover:text-brand-brown-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange"
                >
                  <span className="relative">
                    <Heart aria-hidden="true" className="size-5" strokeWidth={1.9} />
                    {wishlistCount > 0 ? (
                      <span className="absolute -right-2.5 -top-2 grid min-w-4 place-items-center rounded-full bg-brand-orange px-1 text-[0.6rem] font-extrabold leading-4 text-white">
                        {wishlistCount}
                      </span>
                    ) : null}
                  </span>
                  <span className="text-[0.72rem] font-semibold leading-none tracking-[0.01em]">
                    Wishlist
                  </span>
                </Link>

                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button
                      type="button"
                      aria-label={`Open account menu for ${user.name}`}
                      className="group flex cursor-pointer flex-col items-center gap-1 rounded-xl px-1.5 py-1 text-foreground transition-colors hover:text-brand-brown-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange"
                    >
                      <UserAvatar user={user} className="size-6" />
                      <span className="text-[0.72rem] font-semibold leading-none tracking-[0.01em]">
                        Account
                      </span>
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent
                    align="end"
                    sideOffset={10}
                    className="w-60 rounded-2xl border border-brand-border bg-white p-2 shadow-[0_24px_50px_-24px_rgba(111,53,7,0.4)]"
                  >
                    <AccountMenuContent
                      user={user}
                      accountLinks={accountLinks}
                      onLogout={() => void handleLogout()}
                    />
                  </DropdownMenuContent>
                </DropdownMenu>

                <button
                  type="button"
                  onClick={() => void handleLogout()}
                  aria-label="Logout"
                  className="flex cursor-pointer flex-col items-center gap-1 rounded-xl px-1.5 py-1 text-red-600 transition-colors hover:text-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
                >
                  <LogOut aria-hidden="true" className="size-5" strokeWidth={1.9} />
                  <span className="text-[0.72rem] font-semibold leading-none tracking-[0.01em]">
                    Logout
                  </span>
                </button>
              </div>
            </div>
          ) : (
            <div className="hidden items-center md:flex">
              <div className="flex items-center gap-2.5">
                <Button
                  asChild
                  variant="outline"
                  className="h-10 rounded-xl border-brand-brown/35 bg-white px-5 text-sm font-bold text-brand-brown-dark hover:border-brand-brown hover:bg-brand-cream"
                >
                  <Link href="/sign-in">Login</Link>
                </Button>
                <Button
                  asChild
                  className="h-10 rounded-xl bg-brand-brown-dark px-5 text-sm font-bold text-white shadow-[0_8px_18px_-12px_rgba(111,53,7,0.6)] hover:bg-[#5c2c06]"
                >
                  <Link href="/sign-up">Register</Link>
                </Button>
              </div>
            </div>
          )}

          {/* Mobile Hamburger Menu */}
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger asChild>
              <Button
                variant="outline"
                size="icon"
                aria-label="Open navigation menu"
                className="size-10 rounded-xl border-brand-border bg-white text-foreground hover:bg-secondary xl:hidden"
              >
                <Menu aria-hidden="true" className="size-5!" strokeWidth={2.2} />
              </Button>
            </SheetTrigger>
            <SheetContent
              side="right"
              showCloseButton={false}
              className="gap-0 overflow-y-auto border-l-0 bg-white p-6 data-[side=right]:w-[90vw] data-[side=right]:max-w-sm data-[side=right]:sm:max-w-sm"
            >
              <SheetTitle className="sr-only">Navigation menu</SheetTitle>
              <SheetDescription className="sr-only">
                Browse Bechedaw.com links, search listings and manage your account.
              </SheetDescription>

              <div className="flex items-center justify-between gap-3">
                <Logo onClick={() => setMobileOpen(false)} />
                <SheetClose asChild>
                  <Button
                    variant="outline"
                    size="icon"
                    aria-label="Close navigation menu"
                    className="size-9 rounded-xl border-brand-border bg-white text-foreground hover:bg-secondary"
                  >
                    <X aria-hidden="true" className="size-4!" strokeWidth={2.2} />
                  </Button>
                </SheetClose>
              </div>

              <SearchForm
                className="mt-5"
                onSubmitted={() => setMobileOpen(false)}
              />

              <nav aria-label="Mobile navigation" className="mt-4">
                <ul className="flex flex-col">
                  {navLinks.map((link) => {
                    const active = isActive(link.href);
                    return (
                      <li key={link.href}>
                        <Link
                          href={link.href}
                          onClick={() => setMobileOpen(false)}
                          aria-current={active ? "page" : undefined}
                          className={cn(
                            "flex items-center justify-between border-b border-brand-border/60 py-3.5 text-base font-bold transition-colors",
                            active
                              ? "text-brand-brown-dark"
                              : "text-foreground/80 hover:text-brand-brown-dark"
                          )}
                        >
                          {link.label}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </nav>

              {user ? (
                <div className="mt-5 grid gap-1">
                  <div className="mb-2 flex items-center gap-3 rounded-2xl border border-brand-border bg-brand-cream p-3">
                    <UserAvatar user={user} className="size-10" />
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-bold text-foreground">
                        {user.name}
                      </span>
                      <span className="block truncate text-xs text-muted-foreground">
                        {user.email ?? `${user.role} account`}
                      </span>
                    </span>
                  </div>

                  <div className="mb-2 grid grid-cols-2 gap-2">
                    <Link
                      href="/wishlist"
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center justify-center gap-2 rounded-xl border border-brand-border bg-white py-2.5 text-xs font-bold text-foreground hover:bg-secondary"
                    >
                      <Heart aria-hidden="true" className="size-4 text-brand-brown" />
                      Wishlist{wishlistCount > 0 ? ` (${wishlistCount})` : ""}
                    </Link>
                    <Link
                      href="/cart"
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center justify-center gap-2 rounded-xl border border-brand-border bg-white py-2.5 text-xs font-bold text-foreground hover:bg-secondary"
                    >
                      <ShoppingCart aria-hidden="true" className="size-4 text-brand-brown" />
                      Cart{cartCount > 0 ? ` (${cartCount})` : ""}
                    </Link>
                  </div>

                  {accountLinks.map((item) => (
                    <Link
                      key={`${item.label}-${item.href}`}
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-foreground/85 transition-colors hover:bg-secondary hover:text-foreground"
                    >
                      {item.icon}
                      {item.label}
                    </Link>
                  ))}
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => void handleLogout()}
                    className="mt-2 h-11 w-full gap-2 rounded-xl border-red-200 bg-red-50 text-sm font-bold text-red-600 hover:bg-red-100 hover:text-red-600"
                  >
                    <LogOut aria-hidden="true" className="size-4" />
                    Logout
                  </Button>
                </div>
              ) : (
                <div className="mt-6 grid gap-2.5">
                  <Button
                    asChild
                    className="h-11 rounded-xl bg-brand-brown-dark text-sm font-bold text-white hover:bg-[#5c2c06]"
                  >
                    <Link href="/sign-up" onClick={() => setMobileOpen(false)}>
                      Register
                    </Link>
                  </Button>
                  <Button
                    asChild
                    variant="outline"
                    className="h-11 rounded-xl border-brand-brown/35 bg-white text-sm font-bold text-brand-brown-dark hover:bg-brand-cream"
                  >
                    <Link href="/sign-in" onClick={() => setMobileOpen(false)}>
                      Login
                    </Link>
                  </Button>
                </div>
              )}
            </SheetContent>
          </Sheet>
        </div>
      </div>

      {/* Bottom Tier: All Categories Dropdown + Primary Navigation Links (Desktop) */}
      
      <div className="hidden bg-[#fdf5ec] xl:block">
        <div className="mx-auto flex h-13 w-full max-w-[1600px] items-center justify-center gap-6 px-5 sm:px-6 md:px-8 lg:px-12 2xl:px-16">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                className="inline-flex h-9 items-center gap-2 rounded-full bg-brand-brown-dark px-4 text-sm font-bold text-white shadow-[0_6px_14px_-8px_rgba(111,53,7,0.65)] transition-colors hover:bg-[#5c2c06] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange"
              >
                <Menu aria-hidden="true" className="size-4" strokeWidth={2.2} />
                <span>All Categories</span>
                <ChevronDown aria-hidden="true" className="size-4 opacity-85" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="start"
              sideOffset={8}
              className="w-56 rounded-2xl border border-brand-border bg-white p-2 shadow-[0_24px_50px_-24px_rgba(111,53,7,0.35)]"
            >
              {categories.length === 0 ? (
                <DropdownMenuItem
                  disabled
                  className="rounded-xl px-3 py-2 text-xs text-muted-foreground"
                >
                  No categories yet
                </DropdownMenuItem>
              ) : (
                categories.map((cat) => (
                  <DropdownMenuItem
                    key={cat.slug}
                    asChild
                    className="rounded-xl px-3 py-2 text-sm font-medium text-foreground/85 focus:bg-secondary focus:text-foreground"
                  >
                    <Link href={`/browse?category=${cat.slug}`}>{cat.label}</Link>
                  </DropdownMenuItem>
                ))
              )}
              <DropdownMenuSeparator className="my-1 bg-brand-border/70" />
              <DropdownMenuItem
                asChild
                className="rounded-xl px-3 py-2 text-sm font-bold text-brand-brown-dark focus:bg-secondary"
              >
                <Link href="/categories">View All Categories</Link>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <nav aria-label="Primary navigation" className="flex items-center gap-8">
            {navLinks.map((link) => {
              const active = isActive(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "relative py-3 text-[0.92rem] font-semibold tracking-[-0.01em] transition-colors",
                    active
                      ? "font-bold text-brand-brown-dark"
                      : "text-foreground/80 hover:text-brand-brown-dark"
                  )}
                >
                  {link.label}
                </Link>
              );
            })}

            <Link
              href="/cart"
              className="inline-flex items-center gap-1.5 py-3 text-[0.92rem] font-semibold tracking-[-0.01em] text-foreground/85 transition-colors hover:text-brand-brown-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange rounded-lg"
            >
              <span className="relative">
                <ShoppingCart
                  aria-hidden="true"
                  className="size-4.5"
                  strokeWidth={2}
                />
                {cartCount > 0 ? (
                  <span className="absolute -right-2.5 -top-2 grid min-w-4 place-items-center rounded-full bg-brand-orange px-1 text-[0.6rem] font-extrabold leading-4 text-white">
                    {cartCount}
                  </span>
                ) : null}
              </span>
              <span>Cart</span>
            </Link>
          </nav>
        </div>
      </div>
    </header>
  );
}
