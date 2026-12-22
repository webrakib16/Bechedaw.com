"use client";

import { useState, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowLeft,
  ClipboardList,
  FolderKanban,
  LayoutDashboard,
  ListOrdered,
  LogOut,
  Menu,
  Package,
  PlusCircle,
  Receipt,
  Settings,
  ShieldCheck,
  ShoppingBag,
  Star,
  Store,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { useAuth } from "@/components/providers/AuthProvider";
import type { UserRole } from "@/types";

export type DashboardIconName =
  | "overview"
  | "orders"
  | "reviews"
  | "become-seller"
  | "profile"
  | "listings"
  | "create"
  | "sales"
  | "purchases"
  | "users"
  | "sellers"
  | "categories"
  | "transactions"
  | "admin-listings";

const iconMap = {
  overview: LayoutDashboard,
  orders: Package,
  reviews: Star,
  "become-seller": UserPlus,
  profile: Settings,
  listings: Store,
  create: PlusCircle,
  sales: ShoppingBag,
  purchases: ListOrdered,
  users: Users,
  sellers: ShieldCheck,
  categories: FolderKanban,
  transactions: Receipt,
  "admin-listings": ClipboardList,
} as const;

export type DashboardNavItem = {
  label: string;
  href: string;
  icon: DashboardIconName;
};

type DashboardShellProps = {
  role: UserRole;
  roleLabel: string;
  userName: string;
  userEmail: string;
  navItems: DashboardNavItem[];
  children: ReactNode;
};

function SidebarContent({
  roleLabel,
  navItems,
  pathname,
  onNavigate,
  onLogout,
}: {
  roleLabel: string;
  navItems: DashboardNavItem[];
  pathname: string;
  onNavigate?: () => void;
  onLogout: () => void;
}) {
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between gap-2 border-b border-brand-border/70 px-5 py-5">
        <Link
          href="/"
          onClick={onNavigate}
          className="inline-flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange rounded-lg"
        >
          <Image
            src="/images/bechedaw-logo.png"
            alt="Bechedaw.com"
            width={1006}
            height={1112}
            className="h-9 w-auto object-contain"
          />
          <span className="font-sans text-lg font-extrabold tracking-[-0.04em] text-foreground">
            Bechedaw<span className="text-brand-orange">.com</span>
          </span>
        </Link>
      </div>

      <div className="px-4 pt-5">
        <span className="inline-flex w-full items-center justify-center rounded-xl bg-secondary px-3 py-2 text-xs font-extrabold uppercase tracking-[0.12em] text-brand-brown-dark">
          {roleLabel}
        </span>
      </div>

      <nav aria-label="Dashboard navigation" className="mt-4 flex-1 overflow-y-auto px-3 pb-4">
        <ul className="grid gap-1">
          {navItems.map((item) => {
            const Icon = iconMap[item.icon];
            const isOverview = item.href.split("/").length === 3;
            const active = isOverview
              ? pathname === item.href
              : pathname.startsWith(item.href);

            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={onNavigate}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-bold transition-colors",
                    active
                      ? "bg-brand-brown-dark text-white shadow-sm"
                      : "text-foreground/75 hover:bg-secondary hover:text-foreground"
                  )}
                >
                  <Icon aria-hidden="true" className="size-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="grid gap-2 border-t border-brand-border/70 p-4">
        <Link
          href="/"
          onClick={onNavigate}
          className="flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
          Back to Marketplace
        </Link>
        <Button
          type="button"
          variant="outline"
          onClick={onLogout}
          className="h-10 w-full justify-start gap-2.5 rounded-xl border-red-200 bg-red-50 px-3.5 text-sm font-bold text-red-600 hover:bg-red-100 hover:text-red-700"
        >
          <LogOut aria-hidden="true" className="size-4" />
          Logout
        </Button>
      </div>
    </div>
  );
}

export default function DashboardShell({
  role,
  roleLabel,
  userName,
  userEmail,
  navItems,
  children,
}: DashboardShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user: authUser, logout } = useAuth();

  const displayName = authUser?.name ?? userName;
  const displayEmail = authUser?.email ?? userEmail;

  const initials = displayName
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");

  async function handleLogout() {
    setMobileOpen(false);
    await logout();
    toast.success("Logged out successfully.");
    router.push("/sign-in");
  }

  return (
    <div className="flex min-h-screen w-full bg-background">
      {/* Desktop sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-brand-border/80 bg-white lg:sticky lg:top-0 lg:block lg:h-screen">
        <SidebarContent
          roleLabel={roleLabel}
          navItems={navItems}
          pathname={pathname}
          onLogout={handleLogout}
        />
      </aside>

      {/* Main area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-brand-border/80 bg-white/95 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger asChild>
                <Button
                  variant="outline"
                  size="icon"
                  aria-label="Open dashboard menu"
                  className="size-10 rounded-xl border-brand-border bg-white lg:hidden"
                >
                  <Menu aria-hidden="true" className="size-5" />
                </Button>
              </SheetTrigger>
              <SheetContent
                side="left"
                showCloseButton={false}
                className="w-72 border-r border-brand-border bg-white p-0"
              >
                <SheetTitle className="sr-only">Dashboard navigation</SheetTitle>
                <SheetDescription className="sr-only">
                  Navigate between {roleLabel} pages.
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
                  roleLabel={roleLabel}
                  navItems={navItems}
                  pathname={pathname}
                  onNavigate={() => setMobileOpen(false)}
                  onLogout={handleLogout}
                />
              </SheetContent>
            </Sheet>

            <div className="hidden sm:flex sm:items-center sm:gap-2">
              <span className="text-xs font-bold uppercase tracking-[0.1em] text-muted-foreground">
                Switch preview:
              </span>
              {(["user", "seller", "admin"] as const).map((r) => (
                <Link
                  key={r}
                  href={`/dashboard/${r}`}
                  className={cn(
                    "rounded-full px-2.5 py-1 text-[0.7rem] font-bold capitalize transition-colors",
                    role === r
                      ? "bg-brand-orange/20 text-brand-brown-dark"
                      : "bg-secondary text-muted-foreground hover:text-foreground"
                  )}
                >
                  {r}
                </Link>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-right">
              <p className="text-sm font-bold leading-tight text-foreground">
                {displayName}
              </p>
              <p className="hidden text-xs text-muted-foreground sm:block">
                {displayEmail}
              </p>
            </div>
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-[#f4e3cd] text-xs font-extrabold text-brand-brown-dark ring-2 ring-brand-orange/30">
              {initials || "U"}
            </span>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
