import { getMockCategories } from "@/services/dashboard.service";
import AdminCategoriesClient from "./_components/AdminCategoriesClient";

export default function AdminCategoriesPage() {
  return <AdminCategoriesClient initialCategories={getMockCategories()} />;
}
