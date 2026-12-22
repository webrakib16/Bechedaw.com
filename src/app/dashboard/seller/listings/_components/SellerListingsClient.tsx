"use client";

import { useState } from "react";
import Link from "next/link";
import { Pencil, PlusCircle, Trash2 } from "lucide-react";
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
import { formatDate, formatPrice } from "@/lib/format";
import type { Listing } from "@/types";

export default function SellerListingsClient({
  initialListings,
}: {
  initialListings: Listing[];
}) {
  const [listings, setListings] = useState(initialListings);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  function confirmDelete() {
    if (!deleteId) return;
    setListings((prev) => prev.filter((item) => item.id !== deleteId));
    toast.success("Listing removed (UI preview).");
    setDeleteId(null);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-sans text-2xl font-extrabold tracking-[-0.03em] text-foreground">
            My Listings
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            View, edit, or remove the products you have posted.
          </p>
        </div>
        <Button
          asChild
          className="h-10 gap-2 rounded-xl bg-brand-brown-dark px-4 text-sm font-bold text-white hover:bg-[#5c2c06]"
        >
          <Link href="/dashboard/seller/listings/create">
            <PlusCircle aria-hidden="true" className="size-4" />
            New Listing
          </Link>
        </Button>
      </div>

      <div className="rounded-2xl border border-brand-border/80 bg-white p-4 sm:p-6">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Title</TableHead>
              <TableHead>Price</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Views</TableHead>
              <TableHead>Created</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {listings.map((item) => (
              <TableRow key={item.id}>
                <TableCell className="max-w-[240px] truncate font-bold">
                  {item.title}
                </TableCell>
                <TableCell className="font-bold">
                  {formatPrice(item.price)}
                </TableCell>
                <TableCell>
                  <StatusBadge status={item.status} />
                </TableCell>
                <TableCell className="text-muted-foreground">
                  {item.views}
                </TableCell>
                <TableCell className="text-muted-foreground">
                  {formatDate(item.createdAt)}
                </TableCell>
                <TableCell className="text-right">
                  <div className="inline-flex items-center gap-2">
                    <Button
                      asChild
                      size="sm"
                      variant="outline"
                      className="rounded-lg border-brand-border font-bold"
                    >
                      <Link href={`/dashboard/seller/listings/${item.id}/edit`}>
                        <Pencil aria-hidden="true" className="size-3.5" />
                        Edit
                      </Link>
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => setDeleteId(item.id)}
                      className="rounded-lg border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700"
                    >
                      <Trash2 aria-hidden="true" className="size-3.5" />
                      Delete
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
        title="Delete this listing?"
        description="This listing will be removed from your store. Existing historical orders will not be affected."
        confirmLabel="Delete Listing"
        destructive
        onConfirm={confirmDelete}
      />
    </div>
  );
}
