"use client";

import Link from "next/link";
import { MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { getId, type ApiListing } from "@/services/dashboardApi";

export default function SellerListingMenu({
  listing,
  onDelete,
}: {
  listing: ApiListing;
  onDelete: (listing: ApiListing) => void;
}) {
  const listingId = getId(listing);
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label={`Actions for ${listing.title}`}
          className="size-8 rounded-lg text-muted-foreground hover:bg-secondary hover:text-brand-brown-dark"
        >
          <MoreHorizontal aria-hidden="true" className="size-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        className="w-36 rounded-xl border-brand-border bg-white p-1"
      >
        <DropdownMenuItem
          asChild
          className="cursor-pointer rounded-lg px-2.5 py-2 text-xs font-bold focus:bg-secondary"
        >
          <Link href={`/dashboard/seller/listings/${listingId}/edit`}>
            <Pencil aria-hidden="true" className="size-3.5" />
            Edit
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem
          variant="destructive"
          onClick={() => onDelete(listing)}
          className="cursor-pointer rounded-lg px-2.5 py-2 text-xs font-bold"
        >
          <Trash2 aria-hidden="true" className="size-3.5" />
          Delete
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
