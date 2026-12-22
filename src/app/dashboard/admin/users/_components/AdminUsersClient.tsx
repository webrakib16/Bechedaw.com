"use client";

import { useState } from "react";
import { Search } from "lucide-react";
import { toast } from "sonner";
import StatusBadge from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { UserAccount } from "@/types";

export default function AdminUsersClient({
  initialUsers,
}: {
  initialUsers: UserAccount[];
}) {
  const [users, setUsers] = useState(initialUsers);
  const [search, setSearch] = useState("");

  const filtered = users.filter((u) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q)
    );
  });

  function toggleBan(id: string) {
    setUsers((prev) =>
      prev.map((u) => (u.id === id ? { ...u, isBanned: !u.isBanned } : u))
    );
    toast.success("User status updated (UI preview).");
  }

  function promoteToSeller(id: string) {
    setUsers((prev) =>
      prev.map((u) =>
        u.id === id ? { ...u, role: "seller", sellerStatus: "approved" } : u
      )
    );
    toast.success("User promoted to approved seller (UI preview).");
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-sans text-2xl font-extrabold tracking-[-0.03em] text-foreground">
            Manage Users
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Search buyer accounts, ban/unban users, or promote to seller.
          </p>
        </div>
        <div className="relative w-full sm:w-72">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or email..."
            className="h-10 rounded-xl border-brand-border bg-white pl-9 text-sm"
          />
        </div>
      </div>

      <div className="rounded-2xl border border-brand-border/80 bg-white p-4 sm:p-6">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Role</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((user) => (
              <TableRow key={user.id}>
                <TableCell className="font-bold">{user.name}</TableCell>
                <TableCell className="text-muted-foreground">
                  {user.email}
                </TableCell>
                <TableCell className="capitalize font-semibold">
                  {user.role}
                </TableCell>
                <TableCell>
                  <StatusBadge status={user.isBanned ? "banned" : "active"} />
                </TableCell>
                <TableCell className="text-right">
                  <div className="inline-flex flex-wrap justify-end gap-2">
                    {user.role === "user" ? (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => promoteToSeller(user.id)}
                        className="rounded-lg border-brand-border font-bold"
                      >
                        Promote to Seller
                      </Button>
                    ) : null}
                    <Button
                      size="sm"
                      variant={user.isBanned ? "outline" : "destructive"}
                      onClick={() => toggleBan(user.id)}
                      className="rounded-lg font-bold"
                    >
                      {user.isBanned ? "Unban" : "Ban"}
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
