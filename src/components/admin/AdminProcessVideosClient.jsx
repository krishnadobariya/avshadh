"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Trash2 } from "lucide-react";
import { toast } from "sonner";
import {
  createProcessVideoAction,
  deleteProcessVideoAction,
  toggleProcessVideoPublishAction,
  updateProcessVideoOrderAction,
} from "@/actions/process.actions";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";

export function AdminProcessVideosClient({ videos = [], categories = [] }) {
  const router = useRouter();
  const [sourceType, setSourceType] = useState("youtube");
  const [saving, setSaving] = useState(false);

  async function handleCreate(e) {
    e.preventDefault();
    setSaving(true);
    const formData = new FormData(e.currentTarget);
    formData.set("sourceType", sourceType);
    formData.set(
      "isIllustrative",
      e.currentTarget.isIllustrative.checked ? "true" : "false"
    );
    formData.set(
      "isPublished",
      e.currentTarget.isPublished.checked ? "true" : "false"
    );

    const res = await createProcessVideoAction(formData);
    setSaving(false);

    if (!res.ok) {
      toast.error(res.error || "Failed to save video.");
      return;
    }

    toast.success(res.message);
    e.currentTarget.reset();
    router.refresh();
  }

  return (
    <div className="space-y-8">
      <Card>
        <CardHeader>
          <h2 className="text-lg font-semibold text-[#183F20]">Add Process Video</h2>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleCreate} className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1">
              <label className="text-sm font-medium text-stone-700">Title</label>
              <input
                name="title"
                required
                placeholder="e.g. Dehydration & Moisture Control"
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm"
              />
            </div>

            <div className="space-y-1">
              <label className="text-sm font-medium text-stone-700">Process Category</label>
              <select
                name="processCategoryId"
                className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm"
              >
                <option value="">General / Uncategorized</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-sm font-medium text-stone-700">Video Source</label>
              <select
                value={sourceType}
                onChange={(e) => setSourceType(e.target.value)}
                className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm"
              >
                <option value="youtube">YouTube Link</option>
                <option value="vimeo">Vimeo Link</option>
                <option value="upload">Upload Video (Supabase Storage)</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-sm font-medium text-stone-700">Sequence Order</label>
              <input
                type="number"
                name="sortOrder"
                defaultValue={0}
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm"
              />
            </div>

            {sourceType === "upload" ? (
              <div className="space-y-1 sm:col-span-2">
                <label className="text-sm font-medium text-stone-700">Upload Video File</label>
                <input
                  type="file"
                  name="videoFile"
                  accept="video/*"
                  className="w-full text-sm"
                />
              </div>
            ) : (
              <div className="space-y-1 sm:col-span-2">
                <label className="text-sm font-medium text-stone-700">
                  {sourceType === "youtube" ? "YouTube URL" : "Vimeo URL"}
                </label>
                <input
                  name="videoUrl"
                  placeholder={
                    sourceType === "youtube"
                      ? "https://www.youtube.com/watch?v=..."
                      : "https://vimeo.com/..."
                  }
                  className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm"
                />
              </div>
            )}

            <div className="space-y-1">
              <label className="text-sm font-medium text-stone-700">Thumbnail File (Optional)</label>
              <input type="file" name="thumbnailFile" accept="image/*" className="text-sm" />
            </div>

            <div className="space-y-1">
              <label className="text-sm font-medium text-stone-700">Or Thumbnail URL</label>
              <input
                name="thumbnailUrl"
                placeholder="https://..."
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm"
              />
            </div>

            <div className="space-y-1 sm:col-span-2">
              <label className="text-sm font-medium text-stone-700">Description</label>
              <textarea
                name="description"
                rows={3}
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm"
              />
            </div>

            <div className="flex flex-wrap gap-6 sm:col-span-2">
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" name="isIllustrative" />
                Mark as Illustrative Video
              </label>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" name="isPublished" defaultChecked />
                Publish Immediately
              </label>
            </div>

            <div className="sm:col-span-2">
              <Button type="submit" disabled={saving}>
                {saving ? "Saving..." : "Save Process Video"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <h2 className="text-lg font-semibold text-[#183F20]">
            Managed Process Videos ({videos.length})
          </h2>
        </CardHeader>
        <CardContent className="space-y-3">
          {videos.map((v) => (
            <div
              key={v.id}
              className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-stone-200 p-4 text-sm"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <strong className="text-stone-900">{v.title}</strong>
                  <Badge tone={v.is_published ? "emerald" : "amber"}>
                    {v.is_published ? "Published" : "Draft"}
                  </Badge>
                  {v.is_illustrative ? (
                    <Badge tone="neutral">Illustrative</Badge>
                  ) : null}
                </div>
                <p className="text-xs text-stone-500">
                  Category: {v.process_categories?.name || "Uncategorized"} · Source:{" "}
                  {v.source_type} · Sequence: {v.sort_order}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="number"
                  defaultValue={v.sort_order}
                  onBlur={async (e) => {
                    await updateProcessVideoOrderAction(v.id, e.target.value);
                    router.refresh();
                  }}
                  className="w-16 rounded border border-stone-300 px-2 py-1 text-center text-xs"
                  title="Sequence order"
                />

                <button
                  type="button"
                  onClick={async () => {
                    await toggleProcessVideoPublishAction(v.id, !v.is_published);
                    router.refresh();
                  }}
                  className="rounded border border-stone-200 p-1.5 text-stone-700 hover:bg-stone-100"
                  title={v.is_published ? "Unpublish" : "Publish"}
                >
                  {v.is_published ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={async () => {
                    await deleteProcessVideoAction(v.id);
                    router.refresh();
                  }}
                  className="rounded border border-stone-200 p-1.5 text-red-600 hover:bg-red-50"
                  title="Delete"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
