"use client";

import Link from "next/link";
import { MoreHorizontal, Pencil, Sparkles, Trash2 } from "lucide-react";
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
  onPromote,
  promoting = false,
}: {
  listing: ApiListing;
  onDelete: (listing: ApiListing) => void;
  onPromote?: (listing: ApiListing, isFeatured: boolean) => void;
  promoting?: boolean;
}) {
  const listingId = getId(listing);
  const canPromote =
    Boolean(onPromote) &&
    (listing.status === "approved" || listing.status === "active");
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
        className="w-44 rounded-xl border-brand-border bg-white p-1"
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
        {canPromote ? (
          <DropdownMenuItem
            disabled={promoting}
            onClick={() => onPromote?.(listing, !listing.isFeatured)}
            className="cursor-pointer rounded-lg px-2.5 py-2 text-xs font-bold focus:bg-secondary"
          >
            <Sparkles aria-hidden="true" className="size-3.5" />
            {promoting
              ? "Updating..."
              : listing.isFeatured
                ? "Remove promotion"
                : "Promote listing"}
          </DropdownMenuItem>
        ) : null}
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
