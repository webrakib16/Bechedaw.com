import { getMockAdminListings } from "@/services/dashboard.service";
import AdminListingsClient from "./_components/AdminListingsClient";

export default function AdminListingsPage() {
  return <AdminListingsClient initialListings={getMockAdminListings()} />;
}
