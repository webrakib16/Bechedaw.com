import type { ReactNode } from "react";
import AdminDashboardShell from "@/components/dashboard/admin/AdminDashboardShell";
import RoleGuard from "@/components/shared/RoleGuard";

export default function AdminDashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <RoleGuard allowedRoles={["admin"]}>
      <AdminDashboardShell>{children}</AdminDashboardShell>
    </RoleGuard>
  );
}
