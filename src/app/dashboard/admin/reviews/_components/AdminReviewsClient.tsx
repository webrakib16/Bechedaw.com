"use client";

import { useState } from "react";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import ConfirmDialog from "@/components/dashboard/ConfirmDialog";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatDate } from "@/lib/format";
import type { Review } from "@/types";

export default function AdminReviewsClient({
  initialReviews,
}: {
  initialReviews: Review[];
}) {
  const [reviews, setReviews] = useState(initialReviews);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  function confirmDelete() {
    if (!deleteId) return;
    setReviews((prev) => prev.filter((r) => r.id !== deleteId));
    toast.success("Review removed.");
    setDeleteId(null);
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-sans text-2xl font-extrabold tracking-[-0.03em] text-foreground">
          Manage Reviews
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Moderate buyer feedback and remove abusive or fraudulent reviews.
        </p>
      </div>

      <div className="rounded-2xl border border-brand-border/80 bg-white p-4 sm:p-6">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Reviewer</TableHead>
              <TableHead>Seller</TableHead>
              <TableHead>Listing</TableHead>
              <TableHead>Rating</TableHead>
              <TableHead>Comment</TableHead>
              <TableHead>Date</TableHead>
              <TableHead className="text-right">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {reviews.map((review) => (
              <TableRow key={review.id}>
                <TableCell className="font-bold">{review.reviewerName}</TableCell>
                <TableCell className="text-muted-foreground">
                  {review.sellerName}
                </TableCell>
                <TableCell className="max-w-[160px] truncate">
                  {review.listingTitle}
                </TableCell>
                <TableCell className="font-bold text-brand-orange">
                  {review.rating}/5
                </TableCell>
                <TableCell className="max-w-[240px] truncate text-muted-foreground">
                  {review.comment}
                </TableCell>
                <TableCell className="text-muted-foreground">
                  {formatDate(review.createdAt)}
                </TableCell>
                <TableCell className="text-right">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setDeleteId(review.id)}
                    className="rounded-lg border-red-200 text-red-600 hover:bg-red-50"
                  >
                    <Trash2 aria-hidden="true" className="size-3.5" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <ConfirmDialog
        open={Boolean(deleteId)}
        onOpenChange={(open) => !open && setDeleteId(null)}
        title="Delete this review?"
        description="This review will be permanently removed from the platform."
        confirmLabel="Delete Review"
        destructive
        onConfirm={confirmDelete}
      />
    </div>
  );
}
