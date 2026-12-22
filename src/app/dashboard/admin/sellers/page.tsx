import { getMockSellerApplications } from "@/services/dashboard.service";
import AdminSellersClient from "./_components/AdminSellersClient";

export default function AdminSellersPage() {
  const apps = getMockSellerApplications();
  return <AdminSellersClient initialApps={apps} />;
}
