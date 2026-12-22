"use client";

import { useState, type FormEvent } from "react";
import { Plus, Trash2 } from "lucide-react";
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
import type { Category } from "@/types";

export default function AdminCategoriesClient({
  initialCategories,
}: {
  initialCategories: Category[];
}) {
  const [categories, setCategories] = useState(initialCategories);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  function handleAdd(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!name.trim()) {
      toast.error("Category name is required.");
      return;
    }
    const slug = name.trim().toLowerCase().replace(/\s+/g, "-");
    setCategories((prev) => [
      ...prev,
      {
        id: `cat-${slug}-${Date.now()}`,
        name: name.trim(),
        slug,
        description: description.trim() || "Marketplace category",
        image:
          "https://images.unsplash.com/photo-1498049794561-7780e7231661?auto=format&fit=crop&w=900&q=80",
        isActive: true,
        createdAt: new Date().toISOString(),
      },
    ]);
    setName("");
    setDescription("");
    toast.success("Category added (UI preview).");
  }

  function toggleActive(id: string) {
    setCategories((prev) =>
      prev.map((c) => (c.id === id ? { ...c, isActive: !c.isActive } : c))
    );
    toast.success("Category status updated.");
  }

  function removeCategory(id: string) {
    setCategories((prev) => prev.filter((c) => c.id !== id));
    toast.success("Category deleted (UI preview).");
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-sans text-2xl font-extrabold tracking-[-0.03em] text-foreground">
          Manage Categories
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Add, activate/deactivate, or remove product categories.
        </p>
      </div>

      <form
        onSubmit={handleAdd}
        className="grid gap-4 rounded-2xl border border-brand-border/80 bg-white p-5 sm:grid-cols-[1fr_1.4fr_auto] sm:items-end"
      >
        <div>
          <label htmlFor="cat-name" className="mb-1.5 block text-xs font-bold">
            Category Name
          </label>
          <Input
            id="cat-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Sports Gear"
            className="h-10 rounded-xl border-brand-border bg-white"
          />
        </div>
        <div>
          <label htmlFor="cat-desc" className="mb-1.5 block text-xs font-bold">
            Short Description
          </label>
          <Input
            id="cat-desc"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Balls, rackets, gym gear..."
            className="h-10 rounded-xl border-brand-border bg-white"
          />
        </div>
        <Button
          type="submit"
          className="h-10 gap-1.5 rounded-xl bg-brand-brown-dark px-5 text-sm font-bold text-white hover:bg-[#5c2c06]"
        >
          <Plus aria-hidden="true" className="size-4" />
          Add Category
        </Button>
      </form>

      <div className="rounded-2xl border border-brand-border/80 bg-white p-4 sm:p-6">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Slug</TableHead>
              <TableHead>Description</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {categories.map((cat) => (
              <TableRow key={cat.id}>
                <TableCell className="font-bold">{cat.name}</TableCell>
                <TableCell className="text-muted-foreground">{cat.slug}</TableCell>
                <TableCell className="max-w-[260px] truncate text-muted-foreground">
                  {cat.description}
                </TableCell>
                <TableCell>
                  <StatusBadge status={cat.isActive ? "active" : "cancelled"} label={cat.isActive ? "Active" : "Hidden"} />
                </TableCell>
                <TableCell className="text-right">
                  <div className="inline-flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => toggleActive(cat.id)}
                      className="rounded-lg border-brand-border font-bold"
                    >
                      {cat.isActive ? "Hide" : "Show"}
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => removeCategory(cat.id)}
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
    </div>
  );
}
