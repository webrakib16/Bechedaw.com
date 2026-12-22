import { getMockReviews } from "@/services/dashboard.service";
import AdminReviewsClient from "./_components/AdminReviewsClient";

export default function AdminReviewsPage() {
  return <AdminReviewsClient initialReviews={getMockReviews()} />;
}
