"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Search,
  Settings,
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
  /** Pass the authenticated user once auth is wired; omit or null for guests. */
  user?: NavbarUser | null;
  /** Optional sign-out handler (defaults to redirecting to /sign-in). */
  onLogout?: () => void | Promise<void>;
};

const navLinks = [
  { label: "Home", href: "/", hasChevron: false },
  { label: "Browse Listings", href: "/browse", hasChevron: false },
  { label: "Categories", href: "/categories", hasChevron: true },
  { label: "About Us", href: "/about", hasChevron: false },
  { label: "Contact", href: "/contact", hasChevron: false },
] as const;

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
          "shrink-0 rounded-full bg-cover bg-center ring-2 ring-white",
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
        "grid shrink-0 place-items-center rounded-full bg-[#f4e3cd] text-xs font-bold text-brand-brown-dark ring-2 ring-white",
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
        className="h-10 w-auto object-contain sm:h-11 xl:h-12"
      />
      <span className="font-sans text-[1.4rem] font-extrabold leading-none tracking-[-0.04em] text-foreground sm:text-[1.55rem] xl:text-[1.6rem] 2xl:text-[1.8rem]">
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

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = query.trim();
    onSubmitted?.();
    router.push(trimmed ? `/browse?q=${encodeURIComponent(trimmed)}` : "/browse");
  }

  return (
    <form role="search" onSubmit={handleSubmit} className={cn("relative", className)}>
      <Search
        aria-hidden="true"
        strokeWidth={2.2}
        className="pointer-events-none absolute left-3.5 top-1/2 z-10 size-4 -translate-y-1/2 text-muted-foreground"
      />
      <Input
        type="search"
        name="q"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Search listings..."
        aria-label="Search listings"
        className="h-11 rounded-xl border-brand-border bg-white pl-10 pr-3 text-sm text-foreground placeholder:text-muted-foreground/75 focus-visible:border-brand-brown focus-visible:ring-brand-orange/15"
      />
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
          key={item.href}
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

export default function Navbar({ user = null, onLogout }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  async function handleLogout() {
    setMobileOpen(false);
    await onLogout?.();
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
    <header className="sticky top-0 z-50 w-full">
      <div className="border-b border-brand-border/80 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-[4.75rem] max-w-[1600px] items-center gap-3 px-4 sm:px-6 md:h-[5.25rem] lg:px-8 xl:px-10 2xl:px-16">
          <Logo />

          <nav
            aria-label="Primary navigation"
            className="ml-3 hidden items-center gap-4 xl:flex 2xl:gap-8"
          >
            {navLinks.map((link) => {
              const active = isActive(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "relative inline-flex items-center gap-1.5 whitespace-nowrap py-2 text-[0.94rem] font-bold tracking-[-0.01em] transition-colors 2xl:text-[1.03rem]",
                    active
                      ? "text-foreground"
                      : "text-foreground/75 hover:text-foreground"
                  )}
                >
                  {link.label}
                  {link.hasChevron ? (
                    <ChevronDown
                      aria-hidden="true"
                      className="size-3.5 text-foreground/70"
                      strokeWidth={2.5}
                    />
                  ) : null}
                  {active ? (
                    <span
                      aria-hidden="true"
                      className="absolute -bottom-0.5 left-0 h-[3px] w-full rounded-full bg-brand-orange"
                    />
                  ) : null}
                </Link>
              );
            })}
          </nav>

          <div className="ml-auto flex items-center gap-2 sm:gap-2.5">
            <SearchForm className="hidden w-[176px] lg:block xl:w-[168px] 2xl:w-[240px]" />

            {user ? (
              <div className="hidden xl:block">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="outline"
                      aria-label={`Open account menu for ${user.name}`}
                      className="h-11 gap-2 rounded-full border-brand-border bg-white py-1 pl-1 pr-3 text-sm font-bold text-foreground hover:bg-secondary focus-visible:border-brand-orange focus-visible:ring-brand-orange/20 aria-expanded:bg-secondary"
                    >
                      <UserAvatar user={user} className="size-8" />
                      <span className="max-w-[7rem] truncate">
                        {user.name.split(/\s+/)[0]}
                      </span>
                      <ChevronDown
                        aria-hidden="true"
                        className="size-4! text-muted-foreground"
                      />
                    </Button>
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
              </div>
            ) : (
              <div className="hidden items-center gap-2 md:flex">
                <Button
                  asChild
                  variant="outline"
                  className="h-11 rounded-xl border-brand-border bg-white px-4 text-sm font-bold text-foreground hover:bg-secondary xl:px-5"
                >
                  <Link href="/sign-in">Login</Link>
                </Button>
                <Button
                  asChild
                  className="h-11 rounded-xl bg-brand-brown-dark px-4 text-sm font-bold text-white shadow-[0_10px_22px_-14px_var(--brand-brown-dark)] hover:bg-[#5c2c06] xl:px-5"
                >
                  <Link href="/sign-up">Register</Link>
                </Button>
              </div>
            )}

            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger asChild>
                <Button
                  variant="outline"
                  size="icon"
                  aria-label="Open navigation menu"
                  className="size-11 rounded-xl border-brand-border bg-white text-foreground hover:bg-secondary xl:hidden"
                >
                  <Menu aria-hidden="true" className="size-5!" strokeWidth={2.5} />
                </Button>
              </SheetTrigger>
              <SheetContent
                side="right"
                showCloseButton={false}
                className="gap-0 overflow-y-auto border-l-0 bg-white p-6 data-[side=right]:w-[90vw] data-[side=right]:max-w-sm data-[side=right]:sm:max-w-sm"
              >
                <SheetTitle className="sr-only">Navigation menu</SheetTitle>
                <SheetDescription className="sr-only">
                  Browse Bechedaw.com links, search listings and manage your
                  account.
                </SheetDescription>

                <div className="flex items-center justify-between gap-3">
                  <Logo onClick={() => setMobileOpen(false)} />
                  <SheetClose asChild>
                    <Button
                      variant="outline"
                      size="icon"
                      aria-label="Close navigation menu"
                      className="size-10 rounded-xl border-brand-border bg-white text-foreground hover:bg-secondary"
                    >
                      <X aria-hidden="true" className="size-5!" strokeWidth={2.5} />
                    </Button>
                  </SheetClose>
                </div>

                <SearchForm
                  className="mt-6"
                  onSubmitted={() => setMobileOpen(false)}
                />

                <nav aria-label="Mobile navigation" className="mt-5">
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
                              "flex items-center justify-between border-b border-brand-border/70 py-4 text-lg font-bold transition-colors",
                              active
                                ? "text-brand-brown"
                                : "text-foreground/80 hover:text-brand-brown"
                            )}
                          >
                            {link.label}
                            {active ? (
                              <span
                                aria-hidden="true"
                                className="h-1 w-8 rounded-full bg-brand-orange"
                              />
                            ) : null}
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </nav>

                {user ? (
                  <div className="mt-5 grid gap-1">
                    <div className="mb-2 flex items-center gap-3 rounded-2xl border border-brand-border bg-[#fdfaf5] p-3">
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
                    {accountLinks.map((item) => (
                      <Link
                        key={item.href}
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
                      className="h-12 rounded-xl bg-brand-brown-dark text-sm font-bold text-white hover:bg-[#5c2c06]"
                    >
                      <Link href="/sign-up" onClick={() => setMobileOpen(false)}>
                        Register
                      </Link>
                    </Button>
                    <Button
                      asChild
                      variant="outline"
                      className="h-12 rounded-xl border-brand-border bg-white text-sm font-bold text-foreground hover:bg-secondary"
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
      </div>
    </header>
  );
}
