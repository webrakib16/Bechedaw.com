import type { ReactNode } from "react";
import DashboardShell, {
  type DashboardNavItem,
} from "@/components/dashboard/DashboardShell";
import RoleGuard from "@/components/shared/RoleGuard";

const sellerNavItems: DashboardNavItem[] = [
  { label: "Overview", href: "/dashboard/seller", icon: "overview" },
  { label: "My Listings", href: "/dashboard/seller/listings", icon: "listings" },
  {
    label: "Create Listing",
    href: "/dashboard/seller/listings/create",
    icon: "create",
  },
  { label: "My Sales", href: "/dashboard/seller/sales", icon: "sales" },
  {
    label: "My Purchases",
    href: "/dashboard/seller/purchases",
    icon: "purchases",
  },
  {
    label: "Profile Settings",
    href: "/dashboard/seller/profile",
    icon: "profile",
  },
];

export default function SellerDashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <RoleGuard allowedRoles={["seller"]} requireSellerApproved>
      <DashboardShell
        role="seller"
        roleLabel="Seller Dashboard"
        userName="Arif Hossain"
        userEmail="arif@techhub.bd"
        navItems={sellerNavItems}
      >
        {children}
      </DashboardShell>
    </RoleGuard>
  );
}
