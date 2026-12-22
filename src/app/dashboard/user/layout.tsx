import type { ReactNode } from "react";
import DashboardShell, {
  type DashboardNavItem,
} from "@/components/dashboard/DashboardShell";
import RoleGuard from "@/components/shared/RoleGuard";

const userNavItems: DashboardNavItem[] = [
  { label: "Overview", href: "/dashboard/user", icon: "overview" },
  { label: "My Orders", href: "/dashboard/user/orders", icon: "orders" },
  { label: "My Reviews", href: "/dashboard/user/reviews", icon: "reviews" },
  {
    label: "Become a Seller",
    href: "/dashboard/user/become-seller",
    icon: "become-seller",
  },
  { label: "Profile Settings", href: "/dashboard/user/profile", icon: "profile" },
];

export default function UserDashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <RoleGuard allowedRoles={["user"]}>
      <DashboardShell
        role="user"
        roleLabel="Buyer Dashboard"
        userName="Rafiqul Islam"
        userEmail="rafiq@bechedaw.com"
        navItems={userNavItems}
      >
        {children}
      </DashboardShell>
    </RoleGuard>
  );
}
