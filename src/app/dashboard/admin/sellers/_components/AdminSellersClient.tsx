"use client";

import { useState } from "react";
import { toast } from "sonner";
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
import { formatDate } from "@/lib/format";
import type { SellerApplication } from "@/types";

export default function AdminSellersClient({
  initialApps,
}: {
  initialApps: SellerApplication[];
}) {
  const [apps, setApps] = useState(initialApps);
  const [filter, setFilter] = useState<"all" | "pending" | "approved" | "rejected">("all");

  const filtered = apps.filter((a) => filter === "all" || a.status === filter);

  function decide(id: string, status: "approved" | "rejected") {
    setApps((prev) => prev.map((a) => (a.id === id ? { ...a, status } : a)));
    toast.success(`Seller application ${status}.`);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-sans text-2xl font-extrabold tracking-[-0.03em] text-foreground">
            Manage Sellers
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Review seller applications and approve or reject verification requests.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {(["all", "pending", "approved", "rejected"] as const).map((tab) => (
            <Button
              key={tab}
              size="sm"
              variant={filter === tab ? "default" : "outline"}
              onClick={() => setFilter(tab)}
              className={
                filter === tab
                  ? "rounded-full bg-brand-brown-dark font-bold capitalize text-white hover:bg-[#5c2c06]"
                  : "rounded-full border-brand-border bg-white font-bold capitalize"
              }
            >
              {tab}
            </Button>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border border-brand-border/80 bg-white p-4 sm:p-6">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Applicant</TableHead>
              <TableHead>Business Name</TableHead>
              <TableHead>NID / Document</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Date</TableHead>
              <TableHead className="text-right">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((app) => (
              <TableRow key={app.id}>
                <TableCell>
                  <p className="font-bold">{app.userName}</p>
                  <p className="text-xs text-muted-foreground">{app.userEmail}</p>
                </TableCell>
                <TableCell className="font-semibold">{app.businessName}</TableCell>
                <TableCell className="text-muted-foreground">
                  {app.nidOrDocument}
                </TableCell>
                <TableCell>
                  <StatusBadge status={app.status} />
                </TableCell>
                <TableCell className="text-muted-foreground">
                  {formatDate(app.createdAt)}
                </TableCell>
                <TableCell className="text-right">
                  {app.status === "pending" ? (
                    <div className="inline-flex gap-2">
                      <Button
                        size="sm"
                        onClick={() => decide(app.id, "approved")}
                        className="rounded-lg bg-emerald-600 font-bold text-white hover:bg-emerald-700"
                      >
                        Approve
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => decide(app.id, "rejected")}
                        className="rounded-lg font-bold"
                      >
                        Reject
                      </Button>
                    </div>
                  ) : (
                    <span className="text-xs text-muted-foreground">Reviewed</span>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
