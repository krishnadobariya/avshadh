"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Heart, Search } from "lucide-react";
import { toast } from "sonner";
import {
  AVSHDH_PRODUCT_RANGE,
  PRODUCT_GRADE_FILTERS,
  PRODUCT_RANGE_CATEGORIES,
} from "@/config/product-catalog";
import { toggleWishlistAction } from "@/actions/customer.actions";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function CircularOverlayCard({ item, initialWishlisted = false }) {
  const [wishlisted, setWishlisted] = useState(initialWishlisted);
  const [togglingWish, setTogglingWish] = useState(false);

  const handleToggleWishlist = async () => {
    setTogglingWish(true);
    const targetKey = UUID_RE.test(String(item.id || "")) ? item.id : item.slug;
    const res = await toggleWishlistAction(targetKey);
    setTogglingWish(false);
    if (!res?.ok) {
      toast.error(res?.error || "Could not update wishlist.");
      return;
    }
    setWishlisted(Boolean(res.data?.wishlisted));
    toast.success(res.message);
  };

  return (
    <div className="group relative flex flex-col justify-between rounded-2xl border border-[#183F20]/15 bg-[#183F20] px-5 pb-5 pt-24 text-center shadow-xl transition-all duration-200 hover:-translate-y-1 hover:shadow-2xl">
      {/* Top-right Wishlist Heart Button */}
      <button
        type="button"
        onClick={handleToggleWishlist}
        disabled={togglingWish}
        aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
        title={wishlisted ? "Saved in Wishlist" : "Save to Wishlist"}
        className={`absolute top-3.5 right-3.5 z-10 inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border transition-all ${
          wishlisted
            ? "border-[#E2B448] bg-[#E2B448] text-[#183F20]"
            : "border-white/20 bg-white/10 text-white/80 hover:border-[#E2B448] hover:text-[#E2B448]"
        }`}
      >
        <Heart
          fill={wishlisted ? "currentColor" : "none"}
          className="h-4 w-4"
        />
      </button>

      {/* Overlapping Circular Product Photo */}
      <Link
        href={`/products/${item.slug}`}
        className="absolute -top-12 left-1/2 block h-32 w-32 -translate-x-1/2"
      >
        <div className="h-full w-full overflow-hidden rounded-full border-4 border-[#D4DF84] bg-[#0B1C0E] shadow-2xl">
          <img
            src={item.image}
            alt={`${item.freshSource} converted into ${item.name}`}
            className={`h-full w-full object-cover ${item.imgPos} transition-transform duration-500 group-hover:scale-105`}
          />
        </div>
      </Link>

      {/* Centered Title & Specs */}
      <div>
        <Link href={`/products/${item.slug}`} className="inline-block">
          <h3 className="font-sans text-base font-bold leading-snug tracking-normal text-white transition-colors hover:text-[#E2B448] sm:text-[17px]">
            {item.name}
          </h3>
        </Link>
        <p className="mt-1.5 font-sans text-xs leading-relaxed text-[#F7F7EF]/80">
          {item.freshSource} → {item.convertedForm}
        </p>
      </div>

      {/* Centered Actions: View Details & Send Enquiry */}
      <div className="mt-4 flex w-full items-center gap-3 border-t border-white/10 pt-3">
        <Link
          href={`/products/${item.slug}`}
          className="whitespace-nowrap px-1 text-xs font-semibold text-[#F7F7EF]/90 underline-offset-4 transition-colors hover:text-[#E2B448] hover:underline"
        >
          View Details
        </Link>
        <Link
          href={`/wholesale?product=${encodeURIComponent(item.name)}#quote-form`}
          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#E8DFBE] px-3 py-2.5 text-xs font-bold text-[#183F20] transition-colors hover:bg-white"
        >
          Send Enquiry
          <ArrowRight className="h-3.5 w-3.5 text-[#245C28]" />
        </Link>
      </div>
    </div>
  );
}

export function ProductRangeExplorer({
  initialProducts = null,
  initialWishlistedIds = [],
}) {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedGrade, setSelectedGrade] = useState("All Grades");
  const [query, setQuery] = useState("");
  const wishSet = new Set(initialWishlistedIds);

  const catalogItems =
    Array.isArray(initialProducts) && initialProducts.length > 0
      ? initialProducts
      : AVSHDH_PRODUCT_RANGE;

  const filtered = catalogItems.filter((item) => {
    const matchesCat =
      selectedCategory === "All" || item.category === selectedCategory;
    const matchesGrade =
      selectedGrade === "All Grades" || item.gradeType === selectedGrade;
    const q = query.trim().toLowerCase();
    const matchesQuery =
      !q ||
      item.name.toLowerCase().includes(q) ||
      item.freshSource.toLowerCase().includes(q) ||
      item.grade.toLowerCase().includes(q);
    return matchesCat && matchesGrade && matchesQuery;
  });

  return (
    <div className="space-y-10">
      {/* Bold Forest Display Heading & Filter Toolbar on #D4DF84 */}
      <div className="mx-auto max-w-3xl text-center">
        <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-[#183F20]">
          Shop &amp; Source · {filtered.length} Varieties
        </p>
        <h2 className="mt-2 font-serif text-4xl font-bold uppercase tracking-wide text-[#183F20] sm:text-5xl">
          Our Products
        </h2>
        <p className="mx-auto mt-3 max-w-lg text-xs leading-relaxed text-[#183F20]/85 sm:text-sm">
          Filter by category or grade, pick a pack size to add directly to your
          cart, or request a bulk B2B quotation.
        </p>

        {/* Category & Grade Filter Bar + Search */}
        <div className="mt-6 flex flex-col items-center gap-3">
          <div className="flex flex-wrap items-center justify-center gap-2">
            {PRODUCT_RANGE_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`cursor-pointer rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                  selectedCategory === cat
                    ? "bg-[#183F20] text-[#F7F7EF] shadow-xs"
                    : "border border-[#183F20]/20 bg-white/80 text-[#183F20] hover:bg-white"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-1.5">
            {PRODUCT_GRADE_FILTERS.map((grade) => (
              <button
                key={grade}
                type="button"
                onClick={() => setSelectedGrade(grade)}
                className={`cursor-pointer rounded-full px-3 py-1 text-[11px] font-semibold transition-colors ${
                  selectedGrade === grade
                    ? "bg-[#245C28] text-white"
                    : "bg-white/65 text-[#183F20] hover:bg-white"
                }`}
              >
                {grade}
              </button>
            ))}
          </div>

          <div className="relative mt-1 w-full max-w-xs">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#183F20]/60" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search garlic, amla, moringa, DDGS..."
              className="w-full rounded-full border border-[#183F20]/20 bg-white/90 py-2 pl-9 pr-4 text-xs text-[#183F20] placeholder:text-stone-500 focus:border-[#183F20] focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Overlapping Circular Bowl Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-[#183F20]/15 bg-white/80 p-8 text-center text-sm text-[#183F20]">
          No matching products found. Try clearing your filters.
        </div>
      ) : (
        <div className="grid gap-x-6 gap-y-16 pt-12 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((item) => (
            <CircularOverlayCard
              key={item.id}
              item={item}
              initialWishlisted={wishSet.has(item.id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
