import type { ReactNode } from "react";
import SellerDashboardShell from "@/components/dashboard/seller/SellerDashboardShell";
import RoleGuard from "@/components/shared/RoleGuard";

export default function SellerDashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <RoleGuard allowedRoles={["seller"]} requireSellerApproved>
      <SellerDashboardShell>{children}</SellerDashboardShell>
    </RoleGuard>
  );
}
