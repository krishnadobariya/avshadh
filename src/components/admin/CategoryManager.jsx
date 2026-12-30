"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Layers, Plus } from "lucide-react";
import { toast } from "sonner";
import { createCategoryAction } from "@/actions/product.actions";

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

  const inputClass =
    "w-full rounded-xl border border-[#183F20]/15 bg-[#F9F9F4] px-4 py-2.5 text-sm text-[#183F20] placeholder:text-stone-400 transition-colors focus:border-[#E2B448] focus:bg-white focus:ring-2 focus:ring-[#E2B448]/25 focus:outline-none";

  return (
    <div className="rounded-3xl border border-stone-200/80 bg-white p-6 shadow-xs">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#EEF2E6] text-[#183F20]">
            <Layers className="h-4 w-4" />
          </div>
          <h2 className="font-serif text-lg font-bold text-[#183F20]">
            Categories ({categories.length})
          </h2>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {categories.length ? (
          categories.map((cat) => (
            <span
              key={cat.id}
              className="rounded-full border border-[#183F20]/10 bg-[#EEF2E6] px-3 py-1 text-xs font-semibold text-[#183F20]"
            >
              {cat.name}
            </span>
          ))
        ) : (
          <p className="text-sm text-stone-500">No categories yet.</p>
        )}
      </div>

      <form onSubmit={handleAdd} className="mt-5 grid gap-3 sm:grid-cols-12">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="New category name (e.g. DDGS)"
          className={`${inputClass} sm:col-span-4`}
          required
        />
        <input
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Short description (optional)"
          className={`${inputClass} sm:col-span-5`}
        />
        <button
          type="submit"
          disabled={saving}
          className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-full bg-[#183F20] px-5 py-2.5 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#245C28] disabled:opacity-60 sm:col-span-3"
        >
          <Plus className="h-3.5 w-3.5 text-[#E2B448]" />
          {saving ? "Adding..." : "Add Category"}
        </button>
      </form>
    </div>
  );
}
