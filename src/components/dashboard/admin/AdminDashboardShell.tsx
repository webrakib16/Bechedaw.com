"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowLeft,
  BadgeCheck,
  Bell,
  ChevronDown,
  ClipboardList,
  Flag,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  Menu,
  Search,
  ShieldCheck,
  ShoppingBag,
  Star,
  Users,
  Wallet,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/components/providers/AuthProvider";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { openBechedawAssistant } from "@/lib/assistant";
import { cn } from "@/lib/utils";
import { AdminAvatar } from "./AdminUi";

type AdminNavItem = {
  label: string;
  href: string;
  icon: typeof LayoutDashboard;
};

const adminNavItems: AdminNavItem[] = [
  { label: "Overview", href: "/dashboard/admin", icon: LayoutDashboard },
  { label: "Manage Users", href: "/dashboard/admin/users", icon: Users },
  { label: "Manage Sellers", href: "/dashboard/admin/sellers", icon: ShieldCheck },
  {
    label: "Manage Listings",
    href: "/dashboard/admin/listings",
    icon: ClipboardList,
  },
  {
    label: "Manage Categories",
    href: "/dashboard/admin/categories",
    icon: FolderKanban,
  },
  { label: "Manage Orders", href: "/dashboard/admin/orders", icon: ShoppingBag },
  {
    label: "Transactions",
    href: "/dashboard/admin/transactions",
    icon: Wallet,
  },
  { label: "Manage Reviews", href: "/dashboard/admin/reviews", icon: Star },
  { label: "Reported Listings", href: "/dashboard/admin/reports", icon: Flag },
];

function isNavActive(pathname: string, href: string) {
  if (href === "/dashboard/admin") return pathname === href;
  return pathname === href || pathname.startsWith(`${href}/`);
}

function getPageMeta(pathname: string) {
  if (pathname === "/dashboard/admin") {
    return {
      title: "Platform Overview",
      subtitle: "Monitor users, sellers, listings and marketplace revenue",
    };
  }
  if (pathname.startsWith("/dashboard/admin/users")) {
    return {
      title: "Manage Users",
      subtitle: "View accounts, ban or unban users and promote sellers",
    };
  }
  if (pathname.startsWith("/dashboard/admin/sellers")) {
    return {
      title: "Manage Sellers",
      subtitle: "Review applications, approve sellers and monitor performance",
    };
  }
  if (pathname.startsWith("/dashboard/admin/listings")) {
    return {
      title: "Manage Listings",
      subtitle: "Approve, reject, feature and moderate marketplace listings",
    };
  }
  if (pathname.startsWith("/dashboard/admin/categories")) {
    return {
      title: "Manage Categories",
      subtitle: "Create, edit, activate or remove product categories",
    };
  }
  if (pathname.startsWith("/dashboard/admin/orders")) {
    return {
      title: "Manage Orders",
      subtitle: "Track platform orders, inspect details and handle refunds",
    };
  }
  if (pathname.startsWith("/dashboard/admin/transactions")) {
    return {
      title: "Transactions",
      subtitle: "Monitor platform-wide payments and verified revenue",
    };
  }
  if (pathname.startsWith("/dashboard/admin/reviews")) {
    return {
      title: "Manage Reviews",
      subtitle: "Moderate buyer feedback and remove abusive reviews",
    };
  }
  if (pathname.startsWith("/dashboard/admin/reports")) {
    return {
      title: "Reported Listings",
      subtitle: "Review flagged listings and take moderation action",
    };
  }
  return {
    title: "Admin Dashboard",
    subtitle: "Manage the Bechedaw.com marketplace",
  };
}

function SidebarContent({
  pathname,
  onNavigate,
  onLogout,
}: {
  pathname: string;
  onNavigate?: () => void;
  onLogout: () => void;
}) {
  const { user } = useAuth();
  const displayName = user?.name || "Admin Team";
  const displayEmail = user?.email || "admin@bechedaw.com";

  return (
    <div className="flex h-full flex-col">
      <div className="px-5 pb-1 pt-6">
        <Link
          href="/"
          onClick={onNavigate}
          className="flex items-start gap-2.5 rounded-xl pr-8 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange"
        >
          <Image
            src="/images/bechedaw-logo.png"
            alt=""
            width={1006}
            height={1112}
            priority
            className="h-10 w-auto object-contain"
          />
          <span className="min-w-0">
            <span className="block font-sans text-[1.28rem] font-extrabold leading-none tracking-[-0.04em] text-brand-brown-dark">
              Bechedaw<span className="text-brand-orange">.com</span>
            </span>
            <span className="mt-1.5 block text-[0.66rem] font-extrabold uppercase tracking-[0.14em] text-muted-foreground">
              Admin Dashboard
            </span>
          </span>
        </Link>
      </div>

      <Link
        href="/dashboard/admin"
        onClick={onNavigate}
        className="mx-4 mt-5 flex items-center gap-3 rounded-2xl border border-brand-border/80 bg-[#fff7ee] p-3 transition-colors hover:border-brand-orange/50 hover:bg-[#fff3e4]"
      >
        <AdminAvatar
          src={user?.profileImage}
          name={displayName}
          className="size-11 text-sm"
        />
        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-1">
            <span className="truncate text-sm font-extrabold tracking-[-0.01em] text-foreground">
              {displayName}
            </span>
            <BadgeCheck
              aria-hidden="true"
              className="size-4 shrink-0 text-brand-orange"
            />
          </span>
          <span className="mt-0.5 block truncate text-[0.7rem] font-semibold text-muted-foreground">
            {displayEmail}
          </span>
        </span>
        <ChevronDown
          aria-hidden="true"
          className="size-4 shrink-0 text-muted-foreground/70"
        />
      </Link>

      <nav
        aria-label="Admin dashboard navigation"
        className="mt-4 flex-1 overflow-y-auto px-3 pb-4"
      >
        <ul className="grid gap-1.5">
          {adminNavItems.map((item) => {
            const Icon = item.icon;
            const active = isNavActive(pathname, item.href);
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={onNavigate}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-bold transition-all",
                    active
                      ? "bg-gradient-to-r from-[#f9c66f] via-[#f6ae4b] to-[#f28c18] text-[#3b1d07] shadow-[0_10px_22px_-14px_rgba(242,140,24,0.95)] ring-1 ring-brand-orange/25"
                      : "text-foreground/75 hover:bg-secondary/80 hover:text-brand-brown-dark"
                  )}
                >
                  <Icon
                    aria-hidden="true"
                    className="size-4.5 shrink-0"
                    strokeWidth={active ? 2.4 : 2}
                  />
                  <span className="truncate">{item.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="grid gap-2 p-4 pt-2">
        <div className="relative overflow-hidden rounded-2xl border border-brand-orange/30 bg-gradient-to-br from-[#fff5e8] via-[#fde7cb] to-[#f8cc8d] p-4">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-7 -right-5 size-24 rounded-full bg-brand-orange/25 blur-2xl"
          />
          <div className="relative flex items-start gap-3">
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-white/70 text-brand-brown-dark ring-1 ring-brand-orange/30">
              <ShieldCheck
                aria-hidden="true"
                className="size-4.5"
                strokeWidth={2.2}
              />
            </span>
            <div className="min-w-0">
              <p className="text-sm font-extrabold tracking-[-0.01em] text-brand-brown-dark">
                Platform Admin
              </p>
              <p className="mt-1 text-xs font-medium leading-relaxed text-brand-brown-dark/75">
                Full oversight of users, sellers, listings and payments.
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <Link
            href="/"
            onClick={onNavigate}
            className="flex flex-1 items-center gap-2 rounded-xl px-3 py-2 text-xs font-bold text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
          >
            <ArrowLeft aria-hidden="true" className="size-3.5" />
            Marketplace
          </Link>
          <Button
            type="button"
            variant="ghost"
            onClick={onLogout}
            className="h-9 gap-1.5 rounded-xl px-3 text-xs font-bold text-red-600 hover:bg-red-50 hover:text-red-700"
          >
            <LogOut aria-hidden="true" className="size-3.5" />
            Logout
          </Button>
        </div>
      </div>
    </div>
  );
}

export default function AdminDashboardShell({
  children,
}: {
  children: ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const page = getPageMeta(pathname);
  const displayName = user?.name || "Admin Team";

  async function handleLogout() {
    setMobileOpen(false);
    await logout();
    toast.success("Logged out successfully.");
    router.push("/sign-in");
  }

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = searchQuery.trim();
    router.push(
      trimmed
        ? `/dashboard/admin/listings?q=${encodeURIComponent(trimmed)}`
        : "/dashboard/admin/listings"
    );
    setSearchQuery("");
  }

  return (
    <div className="flex min-h-screen w-full bg-background">
      {/* Desktop sidebar */}
      <aside className="hidden w-[272px] shrink-0 border-r border-brand-border/80 bg-[#fffdfa] lg:sticky lg:top-0 lg:block lg:h-screen">
        <SidebarContent
          pathname={pathname}
          onNavigate={() => setMobileOpen(false)}
          onLogout={() => void handleLogout()}
        />
      </aside>

      {/* Main area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 border-b border-brand-border/70 bg-[#fffdfa]/95 backdrop-blur-md">
          <div className="flex items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8 lg:py-4">
            <div className="flex min-w-0 items-center gap-3">
              <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
                <SheetTrigger asChild>
                  <Button
                    variant="outline"
                    size="icon"
                    aria-label="Open dashboard menu"
                    className="size-10 shrink-0 rounded-xl border-brand-border bg-white lg:hidden"
                  >
                    <Menu aria-hidden="true" className="size-5" />
                  </Button>
                </SheetTrigger>
                <SheetContent
                  side="left"
                  showCloseButton={false}
                  className="w-[19rem] border-r border-brand-border bg-[#fffdfa] p-0"
                >
                  <SheetTitle className="sr-only">
                    Admin dashboard navigation
                  </SheetTitle>
                  <SheetDescription className="sr-only">
                    Navigate between admin dashboard pages.
                  </SheetDescription>
                  <div className="absolute right-3 top-4 z-10">
                    <SheetClose asChild>
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label="Close dashboard menu"
                        className="size-9 rounded-lg"
                      >
                        <X aria-hidden="true" className="size-4" />
                      </Button>
                    </SheetClose>
                  </div>
                  <SidebarContent
                    pathname={pathname}
                    onNavigate={() => setMobileOpen(false)}
                    onLogout={() => void handleLogout()}
                  />
                </SheetContent>
              </Sheet>

              <div className="min-w-0">
                <h1 className="truncate font-sans text-lg font-extrabold tracking-[-0.03em] text-foreground sm:text-2xl lg:text-[1.7rem]">
                  {page.title}
                </h1>
                <p className="mt-0.5 hidden truncate text-xs text-muted-foreground sm:block sm:text-sm">
                  {page.subtitle}
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
              <form
                role="search"
                onSubmit={handleSearch}
                className="relative hidden xl:block"
              >
                <Search
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground/80"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  placeholder="Search listings..."
                  aria-label="Search marketplace listings"
                  className="h-10 w-60 rounded-xl border border-brand-border bg-white pl-10 pr-3 text-sm text-foreground shadow-[0_4px_14px_-12px_rgba(111,53,7,0.45)] outline-none transition-colors placeholder:text-muted-foreground/75 focus:border-brand-brown/50 focus:ring-2 focus:ring-brand-orange/15 2xl:w-72"
                />
              </form>

              <button
                type="button"
                onClick={() =>
                  openBechedawAssistant(
                    "I'm the admin of Bechedaw.com. Suggest practical ways to keep seller approvals and listing moderation fast while protecting marketplace trust."
                  )
                }
                className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl border border-brand-orange/35 bg-[#fff4e5] px-2.5 text-xs font-extrabold text-brand-brown-dark transition-colors hover:border-brand-orange/60 hover:bg-[#ffecd4] md:pr-3.5"
              >
                <span className="relative block size-6 shrink-0 overflow-hidden rounded-full bg-white ring-1 ring-brand-orange/30">
                  <Image
                    src="/images/ai-mascot.png"
                    alt=""
                    fill
                    sizes="24px"
                    className="object-cover object-[50%_28%] scale-[1.22]"
                  />
                </span>
                <span className="hidden md:inline">Ask AI</span>
              </button>

              <Link
                href="/dashboard/admin/orders"
                aria-label="Review orders"
                className="grid size-10 place-items-center rounded-xl border border-brand-border bg-white text-foreground/75 transition-colors hover:border-brand-orange/50 hover:bg-secondary hover:text-brand-brown-dark"
              >
                <Bell
                  aria-hidden="true"
                  className="size-4.5"
                  strokeWidth={2}
                />
              </Link>

              <Link
                href="/dashboard/admin"
                aria-label="Open admin overview"
                className="flex items-center gap-1 rounded-full transition-opacity hover:opacity-90"
              >
                <AdminAvatar
                  src={user?.profileImage}
                  name={displayName}
                  className="size-10"
                />
                <ChevronDown
                  aria-hidden="true"
                  className="hidden size-4 text-muted-foreground sm:block"
                />
              </Link>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
