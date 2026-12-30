"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import {
  deleteTestimonialAction,
  upsertPageContentAction,
  upsertSiteSettingAction,
  upsertTestimonialAction,
} from "@/actions/admin.actions";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";

export function AdminContentClient({ pages = [], testimonials = [] }) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);

  async function handleSavePage(e) {
    e.preventDefault();
    setSaving(true);
    const fd = new FormData(e.currentTarget);
    const res = await upsertPageContentAction({
      pageSlug: fd.get("pageSlug"),
      sectionKey: fd.get("sectionKey"),
      title: fd.get("title"),
      subtitle: fd.get("subtitle"),
      body: fd.get("body"),
    });
    setSaving(false);
    if (!res.ok) return toast.error(res.error);
    toast.success("Content saved.");
    router.refresh();
  }

  async function handleAddTestimonial(e) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    const res = await upsertTestimonialAction({
      authorName: fd.get("authorName"),
      authorRole: fd.get("authorRole"),
      companyName: fd.get("companyName"),
      country: fd.get("country"),
      quote: fd.get("quote"),
      rating: fd.get("rating"),
      isPublished: true,
    });
    if (!res.ok) return toast.error(res.error);
    toast.success("Testimonial added.");
    form.reset();
    router.refresh();
  }

  async function handleSaveContact(e) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const res = await upsertSiteSettingAction({
      settingKey: "contact_details",
      settingValue: {
        email: fd.get("email"),
        exportEmail: fd.get("exportEmail"),
        phone: fd.get("phone"),
        address: fd.get("address"),
      },
      isPublic: true,
    });
    if (!res.ok) return toast.error(res.error);
    toast.success("Contact details saved.");
    router.refresh();
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between rounded-xl border border-stone-200 bg-white p-4">
        <span className="text-sm text-stone-700">
          Manage process &amp; facility videos in the Process Videos section.
        </span>
        <Link href="/admin/process-videos">
          <Button size="sm" variant="outline">Open Process Videos</Button>
        </Link>
      </div>

      {/* Page Content */}
      <Card>
        <CardHeader>
          <h2 className="text-lg font-semibold text-[#183F20]">
            Page Content (Homepage, About Us, Quality)
          </h2>
        </CardHeader>
        <CardContent className="space-y-4">
          <form onSubmit={handleSavePage} className="grid gap-3 sm:grid-cols-2">
            <select name="pageSlug" className="rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm">
              <option value="home">Homepage</option>
              <option value="about">About Us</option>
              <option value="quality">Quality Information</option>
            </select>
            <input name="sectionKey" placeholder="Section key (e.g. hero, intro)" required className="rounded-lg border border-stone-300 px-3 py-2 text-sm" />
            <input name="title" placeholder="Title" className="rounded-lg border border-stone-300 px-3 py-2 text-sm" />
            <input name="subtitle" placeholder="Subtitle" className="rounded-lg border border-stone-300 px-3 py-2 text-sm" />
            <textarea name="body" rows={3} placeholder="Body content" className="rounded-lg border border-stone-300 px-3 py-2 text-sm sm:col-span-2" />
            <div className="sm:col-span-2">
              <Button type="submit" disabled={saving}>Save Page Content</Button>
            </div>
          </form>

          {pages.length > 0 ? (
            <div className="space-y-2 border-t border-stone-100 pt-4 text-sm">
              {pages.map((p) => (
                <div key={p.id} className="rounded border border-stone-200 p-3">
                  <strong>{p.page_slug} / {p.section_key}</strong>: {p.title || "—"}
                </div>
              ))}
            </div>
          ) : null}
        </CardContent>
      </Card>

      {/* Testimonials */}
      <Card>
        <CardHeader>
          <h2 className="text-lg font-semibold text-[#183F20]">Testimonials</h2>
        </CardHeader>
        <CardContent className="space-y-4">
          <form onSubmit={handleAddTestimonial} className="grid gap-3 sm:grid-cols-2">
            <input name="authorName" required placeholder="Author Name" className="rounded-lg border border-stone-300 px-3 py-2 text-sm" />
            <input name="authorRole" placeholder="Role (e.g. Procurement Head)" className="rounded-lg border border-stone-300 px-3 py-2 text-sm" />
            <input name="companyName" placeholder="Company" className="rounded-lg border border-stone-300 px-3 py-2 text-sm" />
            <input name="country" placeholder="Country" className="rounded-lg border border-stone-300 px-3 py-2 text-sm" />
            <textarea name="quote" required rows={2} placeholder="Quote" className="rounded-lg border border-stone-300 px-3 py-2 text-sm sm:col-span-2" />
            <input type="number" name="rating" min={1} max={5} defaultValue={5} className="rounded-lg border border-stone-300 px-3 py-2 text-sm" />
            <Button type="submit">Add Testimonial</Button>
          </form>

          <div className="space-y-2">
            {testimonials.map((t) => (
              <div key={t.id} className="flex items-center justify-between rounded border border-stone-200 p-3 text-sm">
                <span>
                  <strong>{t.author_name}</strong> ({t.company_name || t.author_role || "Buyer"}): &ldquo;{t.quote}&rdquo;
                </span>
                <button
                  type="button"
                  onClick={async () => {
                    await deleteTestimonialAction(t.id);
                    router.refresh();
                  }}
                  className="text-red-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Contact Details */}
      <Card>
        <CardHeader>
          <h2 className="text-lg font-semibold text-[#183F20]">Contact Details</h2>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSaveContact} className="grid gap-3 sm:grid-cols-2">
            <input name="email" placeholder="Domestic Sales Email" className="rounded-lg border border-stone-300 px-3 py-2 text-sm" />
            <input name="exportEmail" placeholder="Export Email" className="rounded-lg border border-stone-300 px-3 py-2 text-sm" />
            <input name="phone" placeholder="Phone / WhatsApp" className="rounded-lg border border-stone-300 px-3 py-2 text-sm" />
            <input name="address" placeholder="Office / Dispatch Address" className="rounded-lg border border-stone-300 px-3 py-2 text-sm" />
            <div className="sm:col-span-2">
              <Button type="submit">Save Contact Details</Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
