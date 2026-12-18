"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { upsertSeoSettingAction } from "@/actions/admin.actions";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";

export function AdminSeoClient({ seoList = [] }) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    const fd = new FormData(e.currentTarget);
    const res = await upsertSeoSettingAction({
      pagePath: fd.get("pagePath"),
      pageTitle: fd.get("pageTitle"),
      metaDescription: fd.get("metaDescription"),
      keywords: fd.get("keywords"),
      canonicalUrl: fd.get("canonicalUrl"),
      ogImageUrl: fd.get("ogImageUrl"),
      robotsIndex: fd.get("robotsIndex") === "on",
      robotsFollow: fd.get("robotsFollow") === "on",
    });
    setSaving(false);
    if (!res.ok) return toast.error(res.error);
    toast.success("SEO metadata saved.");
    e.currentTarget.reset();
    router.refresh();
  }

  return (
    <div className="space-y-8">
      <Card>
        <CardHeader>
          <h2 className="text-lg font-semibold text-[#183F20]">Configure Page SEO</h2>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSave} className="grid gap-4 sm:grid-cols-2">
            <input
              name="pagePath"
              required
              placeholder="Page path (e.g. /, /products, /wholesale)"
              className="rounded-lg border border-stone-300 px-3 py-2 text-sm"
            />
            <input
              name="pageTitle"
              placeholder="Page Title"
              className="rounded-lg border border-stone-300 px-3 py-2 text-sm"
            />
            <input
              name="keywords"
              placeholder="Keywords (comma-separated)"
              className="rounded-lg border border-stone-300 px-3 py-2 text-sm"
            />
            <input
              name="canonicalUrl"
              placeholder="Canonical URL"
              className="rounded-lg border border-stone-300 px-3 py-2 text-sm"
            />
            <input
              name="ogImageUrl"
              placeholder="OG Image URL"
              className="rounded-lg border border-stone-300 px-3 py-2 text-sm sm:col-span-2"
            />
            <textarea
              name="metaDescription"
              rows={2}
              placeholder="Meta Description"
              className="rounded-lg border border-stone-300 px-3 py-2 text-sm sm:col-span-2"
            />
            <div className="flex gap-6 sm:col-span-2">
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" name="robotsIndex" defaultChecked />
                Robots: Index
              </label>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" name="robotsFollow" defaultChecked />
                Robots: Follow
              </label>
            </div>
            <div className="sm:col-span-2">
              <Button type="submit" disabled={saving}>
                {saving ? "Saving..." : "Save SEO Settings"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <h2 className="text-lg font-semibold text-[#183F20]">Configured Pages</h2>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          {seoList.map((item) => (
            <div key={item.id} className="rounded-lg border border-stone-200 p-4">
              <p className="font-semibold text-[#183F20]">
                {item.page_path} — {item.page_title || "Untitled"}
              </p>
              <p className="text-xs text-stone-600">{item.meta_description || "No description"}</p>
              <p className="mt-1 text-xs text-stone-500">
                Robots: {item.robots_index ? "index" : "noindex"},{" "}
                {item.robots_follow ? "follow" : "nofollow"}
              </p>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
