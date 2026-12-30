"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Globe, Pencil, Search } from "lucide-react";
import { toast } from "sonner";
import { upsertSeoSettingAction } from "@/actions/admin.actions";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";

const SITE_PAGES = [
  { path: "/", label: "Homepage (/)" },
  { path: "/products", label: "Our Products (/products)" },
  { path: "/shop", label: "Shop Online (/shop)" },
  { path: "/wholesale", label: "Global Export & Bulk Supply (/wholesale)" },
  { path: "/about", label: "About Us (/about)" },
  { path: "/blog", label: "Blog (/blog)" },
  { path: "/contact", label: "Contact Us (/contact)" },
  { path: "/ddgs-supplier", label: "DDGS Supplier (/ddgs-supplier)" },
  { path: "/ddgs-exporter", label: "DDGS Exporter (/ddgs-exporter)" },
  { path: "/onion-powder-supplier", label: "Onion Powder Supplier (/onion-powder-supplier)" },
  { path: "/garlic-powder-supplier", label: "Garlic Powder Supplier (/garlic-powder-supplier)" },
  { path: "/tomato-powder-supplier", label: "Tomato Powder Supplier (/tomato-powder-supplier)" },
  { path: "/vegetable-powder-supplier", label: "Vegetable Powder Supplier (/vegetable-powder-supplier)" },
  {
    path: "/bulk-food-ingredients-supplier",
    label: "Bulk Food Ingredients Supplier (/bulk-food-ingredients-supplier)",
  },
];

const EMPTY_FORM = {
  pagePath: "/",
  pageTitle: "",
  metaDescription: "",
  keywords: "",
  canonicalUrl: "",
  ogImageUrl: "",
  robotsIndex: true,
  robotsFollow: true,
};

export function AdminSeoClient({ seoList = [] }) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [customMode, setCustomMode] = useState(false);

  const initialMatch = seoList.find((item) => item.page_path === "/");
  const [formState, setFormState] = useState(() =>
    initialMatch
      ? {
          pagePath: initialMatch.page_path,
          pageTitle: initialMatch.page_title || "",
          metaDescription: initialMatch.meta_description || "",
          keywords: initialMatch.keywords || "",
          canonicalUrl: initialMatch.canonical_url || "",
          ogImageUrl: initialMatch.og_image_url || "",
          robotsIndex: Boolean(initialMatch.robots_index),
          robotsFollow: Boolean(initialMatch.robots_follow),
        }
      : EMPTY_FORM
  );

  function loadPathIntoForm(path) {
    const existing = seoList.find((item) => item.page_path === path);
    const isKnown = SITE_PAGES.some((p) => p.path === path);
    setCustomMode(!isKnown);
    if (existing) {
      setFormState({
        pagePath: existing.page_path,
        pageTitle: existing.page_title || "",
        metaDescription: existing.meta_description || "",
        keywords: existing.keywords || "",
        canonicalUrl: existing.canonical_url || "",
        ogImageUrl: existing.og_image_url || "",
        robotsIndex: Boolean(existing.robots_index),
        robotsFollow: Boolean(existing.robots_follow),
      });
    } else {
      setFormState({ ...EMPTY_FORM, pagePath: path });
    }
  }

  function handleSelectPage(value) {
    if (value === "__custom__") {
      setCustomMode(true);
      setFormState({ ...EMPTY_FORM, pagePath: "" });
      return;
    }
    loadPathIntoForm(value);
  }

  async function handleSave(e) {
    e.preventDefault();
    if (!formState.pagePath.trim()) {
      toast.error("Please enter or select a page path.");
      return;
    }
    setSaving(true);
    const res = await upsertSeoSettingAction({
      pagePath: formState.pagePath.trim(),
      pageTitle: formState.pageTitle,
      metaDescription: formState.metaDescription,
      keywords: formState.keywords,
      canonicalUrl: formState.canonicalUrl,
      ogImageUrl: formState.ogImageUrl,
      robotsIndex: formState.robotsIndex,
      robotsFollow: formState.robotsFollow,
    });
    setSaving(false);
    if (!res.ok) return toast.error(res.error);
    toast.success(`SEO metadata saved for ${formState.pagePath.trim()}`);
    router.refresh();
  }

  const inputClass =
    "w-full rounded-xl border border-[#183F20]/15 bg-white px-4 py-2.5 text-sm text-[#183F20] placeholder:text-stone-400 transition-colors focus:border-[#E2B448] focus:ring-2 focus:ring-[#E2B448]/25 focus:outline-none";

  const configuredPaths = new Set(seoList.map((item) => item.page_path));

  return (
    <div className="space-y-8">
      <Card className="rounded-3xl border-[#183F20]/10 shadow-sm">
        <CardHeader className="border-b border-[#183F20]/10 bg-[#F7F7EF]/60 px-6 py-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold text-[#183F20]">
                Configure Page SEO
              </h2>
              <p className="text-xs text-[#183F20]/65">
                Pick any site page below (or enter a custom path like{" "}
                <span className="font-mono">/products/red-onion-powder</span>) to
                override its live title, meta description, keywords, and OpenGraph image.
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#183F20]/10 px-3 py-1 text-xs font-semibold text-[#183F20]">
              <Globe className="h-3.5 w-3.5" />
              {seoList.length} / {SITE_PAGES.length} core pages customized
            </span>
          </div>
        </CardHeader>
        <CardContent className="p-6">
          <form onSubmit={handleSave} className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#183F20]/70">
                Select Page
              </label>
              <select
                value={customMode ? "__custom__" : formState.pagePath}
                onChange={(e) => handleSelectPage(e.target.value)}
                className={inputClass}
              >
                {SITE_PAGES.map((page) => (
                  <option key={page.path} value={page.path}>
                    {configuredPaths.has(page.path) ? "✓ " : ""}
                    {page.label}
                  </option>
                ))}
                <option value="__custom__">+ Custom Page Path...</option>
              </select>
            </div>

            {customMode ? (
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#183F20]/70">
                  Custom Page Path
                </label>
                <input
                  value={formState.pagePath}
                  onChange={(e) =>
                    setFormState((s) => ({ ...s, pagePath: e.target.value }))
                  }
                  required
                  placeholder="/products/red-onion-powder"
                  className={inputClass}
                />
              </div>
            ) : (
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#183F20]/70">
                  Page Title
                </label>
                <input
                  value={formState.pageTitle}
                  onChange={(e) =>
                    setFormState((s) => ({ ...s, pageTitle: e.target.value }))
                  }
                  placeholder="e.g. Dehydrated Vegetable Powders & DDGS Exporter"
                  className={inputClass}
                />
              </div>
            )}

            {customMode && (
              <div className="space-y-1.5 sm:col-span-2">
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#183F20]/70">
                  Page Title
                </label>
                <input
                  value={formState.pageTitle}
                  onChange={(e) =>
                    setFormState((s) => ({ ...s, pageTitle: e.target.value }))
                  }
                  placeholder="e.g. Red Onion Powder Bulk Supplier | AVSHDH ORGANICS"
                  className={inputClass}
                />
              </div>
            )}

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#183F20]/70">
                Keywords (comma-separated)
              </label>
              <input
                value={formState.keywords}
                onChange={(e) =>
                  setFormState((s) => ({ ...s, keywords: e.target.value }))
                }
                placeholder="dehydrated onion powder, ddgs exporter india"
                className={inputClass}
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#183F20]/70">
                Canonical URL (Optional)
              </label>
              <input
                value={formState.canonicalUrl}
                onChange={(e) =>
                  setFormState((s) => ({ ...s, canonicalUrl: e.target.value }))
                }
                placeholder="https://avshdhorganics.com/products"
                className={inputClass}
              />
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#183F20]/70">
                OG Image URL (Optional)
              </label>
              <input
                value={formState.ogImageUrl}
                onChange={(e) =>
                  setFormState((s) => ({ ...s, ogImageUrl: e.target.value }))
                }
                placeholder="https://.../og-banner.jpg"
                className={inputClass}
              />
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#183F20]/70">
                Meta Description
              </label>
              <textarea
                rows={3}
                value={formState.metaDescription}
                onChange={(e) =>
                  setFormState((s) => ({ ...s, metaDescription: e.target.value }))
                }
                placeholder="Concise 140–160 character summary for Google search results..."
                className={inputClass}
              />
            </div>

            <div className="flex flex-wrap gap-6 pt-1 sm:col-span-2">
              <label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-[#183F20]">
                <input
                  type="checkbox"
                  checked={formState.robotsIndex}
                  onChange={(e) =>
                    setFormState((s) => ({ ...s, robotsIndex: e.target.checked }))
                  }
                  className="h-4 w-4 rounded border-[#183F20]/30 text-[#183F20] focus:ring-[#E2B448]"
                />
                Robots: Index
              </label>
              <label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-[#183F20]">
                <input
                  type="checkbox"
                  checked={formState.robotsFollow}
                  onChange={(e) =>
                    setFormState((s) => ({ ...s, robotsFollow: e.target.checked }))
                  }
                  className="h-4 w-4 rounded border-[#183F20]/30 text-[#183F20] focus:ring-[#E2B448]"
                />
                Robots: Follow
              </label>
            </div>

            <div className="pt-2 sm:col-span-2">
              <Button type="submit" disabled={saving}>
                {saving ? "Saving..." : "Save SEO Settings"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card className="rounded-3xl border-[#183F20]/10 shadow-sm">
        <CardHeader className="border-b border-[#183F20]/10 bg-[#F7F7EF]/60 px-6 py-4">
          <h2 className="text-lg font-semibold text-[#183F20]">
            Configured Pages ({seoList.length})
          </h2>
        </CardHeader>
        <CardContent className="p-6">
          {seoList.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#183F20]/20 bg-[#F7F7EF]/50 px-6 py-10 text-center">
              <Search className="h-8 w-8 text-[#183F20]/35" />
              <p className="mt-3 text-sm font-semibold text-[#183F20]">
                No custom SEO overrides saved yet
              </p>
              <p className="mt-1 max-w-md text-xs text-[#183F20]/65">
                All pages currently use their built-in default titles and descriptions.
                Select any page above and save to override it dynamically.
              </p>
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {seoList.map((item) => (
                <div
                  key={item.id}
                  className="flex items-start justify-between gap-4 rounded-2xl border border-[#183F20]/10 bg-white p-4 transition-colors hover:border-[#183F20]/25"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-[#183F20]" />
                      <span className="truncate font-mono text-xs font-semibold text-[#183F20]">
                        {item.page_path}
                      </span>
                    </div>
                    <p className="truncate text-sm font-semibold text-[#183F20]">
                      {item.page_title || "Default Title"}
                    </p>
                    <p className="line-clamp-2 text-xs text-stone-600">
                      {item.meta_description || "No custom meta description"}
                    </p>
                    <p className="text-[11px] font-medium text-stone-400">
                      Robots: {item.robots_index ? "index" : "noindex"},{" "}
                      {item.robots_follow ? "follow" : "nofollow"}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      loadPathIntoForm(item.page_path);
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[#183F20]/15 bg-[#F7F7EF] px-3 py-1.5 text-xs font-semibold text-[#183F20] transition-colors hover:bg-[#183F20] hover:text-white"
                  >
                    <Pencil className="h-3 w-3" />
                    Edit
                  </button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
