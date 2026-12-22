import { getMockUsers } from "@/services/dashboard.service";
import AdminUsersClient from "./_components/AdminUsersClient";

export default function AdminUsersPage() {
  const users = getMockUsers().filter((u) => u.role !== "admin");
  return <AdminUsersClient initialUsers={users} />;
}
