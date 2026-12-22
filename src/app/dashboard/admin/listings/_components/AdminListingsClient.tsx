"use client";

import { useState } from "react";
import { Star, Trash2 } from "lucide-react";
import { toast } from "sonner";
import ConfirmDialog from "@/components/dashboard/ConfirmDialog";
import StatusBadge from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatPrice } from "@/lib/format";
import type { Listing, ListingStatus } from "@/types";

export default function AdminListingsClient({
  initialListings,
}: {
  initialListings: Listing[];
}) {
  const [listings, setListings] = useState(initialListings);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  function setStatus(id: string, status: ListingStatus) {
    setListings((prev) => prev.map((l) => (l.id === id ? { ...l, status } : l)));
    toast.success(`Listing status changed to ${status}.`);
  }

  function toggleFeatured(id: string) {
    setListings((prev) =>
      prev.map((l) => (l.id === id ? { ...l, isFeatured: !l.isFeatured } : l))
    );
    toast.success("Featured flag updated.");
  }

  function confirmDelete() {
    if (!deleteId) return;
    setListings((prev) => prev.filter((l) => l.id !== deleteId));
    toast.success("Listing removed.");
    setDeleteId(null);
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-sans text-2xl font-extrabold tracking-[-0.03em] text-foreground">
          Manage Listings
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Approve, reject, feature, or remove marketplace listings.
        </p>
      </div>

      <div className="rounded-2xl border border-brand-border/80 bg-white p-4 sm:p-6">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Title</TableHead>
              <TableHead>Price</TableHead>
              <TableHead>Location</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Featured</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {listings.map((item) => (
              <TableRow key={item.id}>
                <TableCell className="max-w-[220px] truncate font-bold">
                  {item.title}
                </TableCell>
                <TableCell className="font-bold">
                  {formatPrice(item.price)}
                </TableCell>
                <TableCell className="text-muted-foreground">
                  {item.location}
                </TableCell>
                <TableCell>
                  <StatusBadge status={item.status} />
                </TableCell>
                <TableCell>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => toggleFeatured(item.id)}
                    className={`rounded-lg font-bold ${
                      item.isFeatured
                        ? "border-brand-orange/40 bg-amber-50 text-amber-800"
                        : "border-brand-border text-muted-foreground"
                    }`}
                  >
                    <Star
                      aria-hidden="true"
                      className={`size-3.5 ${item.isFeatured ? "fill-brand-orange text-brand-orange" : ""}`}
                    />
                    {item.isFeatured ? "Featured" : "Standard"}
                  </Button>
                </TableCell>
                <TableCell className="text-right">
                  <div className="inline-flex gap-2">
                    {item.status !== "approved" ? (
                      <Button
                        size="sm"
                        onClick={() => setStatus(item.id, "approved")}
                        className="rounded-lg bg-emerald-600 font-bold text-white hover:bg-emerald-700"
                      >
                        Approve
                      </Button>
                    ) : (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setStatus(item.id, "rejected")}
                        className="rounded-lg border-brand-border font-bold"
                      >
                        Reject
                      </Button>
                    )}
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setDeleteId(item.id)}
                      className="rounded-lg border-red-200 text-red-600 hover:bg-red-50"
                    >
                      <Trash2 aria-hidden="true" className="size-3.5" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <ConfirmDialog
        open={Boolean(deleteId)}
        onOpenChange={(open) => !open && setDeleteId(null)}
        title="Remove this listing?"
        description="This will remove the listing from the public marketplace."
        confirmLabel="Remove"
        destructive
        onConfirm={confirmDelete}
      />
    </div>
  );
}
