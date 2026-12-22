import type { ReactNode } from "react";
import DashboardShell, {
  type DashboardNavItem,
} from "@/components/dashboard/DashboardShell";
import RoleGuard from "@/components/shared/RoleGuard";

const adminNavItems: DashboardNavItem[] = [
  { label: "Overview", href: "/dashboard/admin", icon: "overview" },
  { label: "Manage Users", href: "/dashboard/admin/users", icon: "users" },
  { label: "Manage Sellers", href: "/dashboard/admin/sellers", icon: "sellers" },
  {
    label: "Manage Listings",
    href: "/dashboard/admin/listings",
    icon: "admin-listings",
  },
  {
    label: "Manage Categories",
    href: "/dashboard/admin/categories",
    icon: "categories",
  },
  { label: "Manage Orders", href: "/dashboard/admin/orders", icon: "orders" },
  {
    label: "Transactions",
    href: "/dashboard/admin/transactions",
    icon: "transactions",
  },
  { label: "Manage Reviews", href: "/dashboard/admin/reviews", icon: "reviews" },
];

export default function AdminDashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <RoleGuard allowedRoles={["admin"]}>
      <DashboardShell
        role="admin"
        roleLabel="Admin Dashboard"
        userName="Admin Team"
        userEmail="admin@bechedaw.com"
        navItems={adminNavItems}
      >
        {children}
      </DashboardShell>
    </RoleGuard>
  );
}
