"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { createCategoryAction } from "@/actions/product.actions";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";

export function CategoryManager({ categories = [] }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleAdd(e) {
    e.preventDefault();
    setSaving(true);
    const res = await createCategoryAction({ name, description });
    setSaving(false);

    if (!res.ok) {
      toast.error(res.error || "Failed to create category.");
      return;
    }

    toast.success("Category created.");
    setName("");
    setDescription("");
    router.refresh();
  }

  return (
    <Card>
      <CardHeader>
        <h2 className="text-lg font-semibold text-[#183F20]">Categories</h2>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-wrap gap-2">
          {categories.length ? (
            categories.map((cat) => (
              <Badge key={cat.id} tone="emerald">
                {cat.name}
              </Badge>
            ))
          ) : (
            <p className="text-sm text-stone-500">No categories yet.</p>
          )}
        </div>

        <form onSubmit={handleAdd} className="grid gap-3 sm:grid-cols-3">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="New category name (e.g. DDGS)"
            className="rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-[#245C28] focus:outline-none"
            required
          />
          <input
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Short description (optional)"
            className="rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-[#245C28] focus:outline-none"
          />
          <Button type="submit" disabled={saving}>
            {saving ? "Adding..." : "Add Category"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
