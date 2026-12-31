"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  FileText,
  Heart,
  HelpCircle,
  MessageCircle,
  Package,
  Recycle,
  ShieldCheck,
  Sprout,
  Star,
} from "lucide-react";
import { toast } from "sonner";
import { submitReviewAction, toggleWishlistAction } from "@/actions/customer.actions";
import { getEnrichedProductDetails } from "@/lib/product-details";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";

export function ProductDetailClient({ product, initialWishlisted = false }) {
  const images = product.images || [];
  const specs = product.specifications || [];
  const docs = (product.documents || []).filter((d) => d.is_public);
  const reviews = (product.reviews || []).filter((r) => r.is_approved);

  const [activeImage, setActiveImage] = useState(images[0]?.image_url || null);
  const [wishlisted, setWishlisted] = useState(initialWishlisted);
  const [togglingWishlist, setTogglingWishlist] = useState(false);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState("");
  const [reviewComment, setReviewComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);

  const isDdgs = String(product.slug || "").toLowerCase().includes("ddgs");
  const fallbackDetails = getEnrichedProductDetails(product);
  const dbSections =
    product.detail_sections && typeof product.detail_sections === "object"
      ? product.detail_sections
      : {};
  const dbHighlights = Array.isArray(dbSections.highlights)
    ? dbSections.highlights.filter((h) => h?.label && h?.value)
    : [];
  const dbApps = Array.isArray(dbSections.applications)
    ? dbSections.applications.filter((a) => a?.title && a?.desc)
    : [];
  const dbQuality = Array.isArray(dbSections.qualityPoints)
    ? dbSections.qualityPoints.map((q) => String(q).trim()).filter(Boolean)
    : [];
  const dbFaqs = Array.isArray(dbSections.faqs)
    ? dbSections.faqs.filter((f) => f?.q && f?.a)
    : [];

  const details = {
    ...fallbackDetails,
    highlights: dbHighlights.length > 0 ? dbHighlights : fallbackDetails.highlights,
    applications: dbApps.length > 0 ? dbApps : fallbackDetails.applications,
    qualityPoints: dbQuality.length > 0 ? dbQuality : fallbackDetails.qualityPoints,
    faqs: dbFaqs.length > 0 ? dbFaqs : fallbackDetails.faqs,
  };
  const displaySpecs = specs.length > 0 ? specs : details.specs;
  const quoteHref = `/wholesale?product=${encodeURIComponent(product.name)}#quote-form`;
  const whatsappText = encodeURIComponent(
    `Hello AVSHDH ORGANICS, I would like to enquire / order ${product.name}. Please share pricing and availability.`
  );
  const whatsappHref = `https://wa.me/917359266934?text=${whatsappText}`;

  async function handleWishlist() {
    setTogglingWishlist(true);
    const res = await toggleWishlistAction(product.id);
    setTogglingWishlist(false);
    if (!res.ok) {
      toast.error(res.error || "Please sign in to save items to your wishlist.");
      return;
    }
    setWishlisted(Boolean(res.data?.wishlisted));
    toast.success(res.message);
  }

  async function handleReviewSubmit(e) {
    e.preventDefault();
    setSubmittingReview(true);
    const res = await submitReviewAction({
      productId: product.id,
      rating: reviewRating,
      title: reviewTitle,
      comment: reviewComment,
    });
    setSubmittingReview(false);
    if (!res.ok) {
      toast.error(res.error || "Please sign in to submit a review.");
      return;
    }
    toast.success("Review submitted.");
    setReviewTitle("");
    setReviewComment("");
  }

  return (
    <div className="space-y-12">
      {/* Top Grid: Images + Core Info */}
      <div className="grid gap-10 lg:grid-cols-2">
        <div className="space-y-3">
          <div className="aspect-[4/3] overflow-hidden rounded-2xl border border-stone-200 bg-stone-100">
            {activeImage ? (
              <img
                src={activeImage}
                alt={product.name}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-stone-400">
                No product image uploaded
              </div>
            )}
          </div>

          {images.length > 1 ? (
            <div className="flex flex-wrap gap-2">
              {images.map((img) => (
                <button
                  key={img.id}
                  type="button"
                  onClick={() => setActiveImage(img.image_url)}
                  className={`h-16 w-16 overflow-hidden rounded-lg border-2 cursor-pointer ${
                    activeImage === img.image_url
                      ? "border-[#245C28]"
                      : "border-stone-200"
                  }`}
                >
                  <img
                    src={img.image_url}
                    alt={img.alt_text || product.name}
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          ) : null}
        </div>

        <div className="space-y-5">
          <div className="flex flex-wrap items-center gap-2">
            {product.category ? (
              <Badge tone="emerald">{product.category}</Badge>
            ) : null}
            {product.origin_country ? (
              <Badge tone="neutral">Origin: {product.origin_country}</Badge>
            ) : null}
          </div>

          <h1 className="text-3xl font-bold text-[#183F20] sm:text-4xl">
            {product.name}
          </h1>

          <p className="text-base leading-relaxed text-stone-600">
            {details.summary}
          </p>

          {/* Key Highlights Grid */}
          {!isDdgs ? (
            <div className="grid grid-cols-2 gap-3 rounded-2xl border border-[#183F20]/10 bg-[#F7F7EF] p-4">
              {details.highlights.map((h) => (
                <div key={h.label}>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-stone-500">
                    {h.label}
                  </p>
                  <p className="mt-0.5 text-sm font-bold text-[#183F20]">
                    {h.value}
                  </p>
                </div>
              ))}
            </div>
          ) : null}

          {/* Actions */}
          <div className="space-y-3 pt-2">
            <div className="flex flex-wrap gap-3">
              <Link href={quoteHref}>
                <Button size="lg">
                  Request Quotation
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>

              <a
                href={whatsappHref}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-[#245C28]/30 bg-[#EEF2E6] px-5 py-2.5 text-sm font-semibold text-[#183F20] transition-colors hover:bg-[#E2EBD4]"
              >
                <MessageCircle className="h-4 w-4 text-[#245C28]" />
                WhatsApp Quick Order
              </a>

              <button
                type="button"
                onClick={handleWishlist}
                disabled={togglingWishlist}
                className={`inline-flex cursor-pointer items-center gap-2 rounded-xl border px-5 py-2.5 text-sm font-semibold transition-all disabled:opacity-60 ${
                  wishlisted
                    ? "border-[#E2B448] bg-[#EEF2E6] text-[#183F20]"
                    : "border-stone-300 bg-white text-[#183F20] hover:border-[#183F20]"
                }`}
              >
                <Heart
                  fill={wishlisted ? "currentColor" : "none"}
                  className={`h-4 w-4 ${wishlisted ? "text-rose-600" : ""}`}
                />
                {wishlisted ? "In Wishlist" : "Wishlist"}
              </button>
            </div>
            <p className="text-xs text-stone-500">
              Available in B2B bulk (25–50 kg bags) &amp; B2C retail pouches · Lab COA &amp; pan-India / global export dispatch.
            </p>
          </div>
        </div>
      </div>

      {/* Product Description, Packaging & Documents */}
      <div className="grid gap-6 md:grid-cols-3">
        <Card className="md:col-span-2">
          <CardContent className="space-y-2 p-6">
            <h2 className="text-lg font-semibold text-[#183F20]">
              Product Description
            </h2>
            <p className="whitespace-pre-line text-sm leading-relaxed text-stone-700">
              {details.description}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="space-y-2 p-6">
            <div className="flex items-center gap-2 text-[#183F20]">
              <Package className="h-4 w-4 text-[#245C28]" />
              <h2 className="text-base font-semibold">Packaging &amp; Supply</h2>
            </div>
            <p className="whitespace-pre-line text-sm leading-relaxed text-stone-600">
              {details.packaging}
            </p>
          </CardContent>
        </Card>

        {product.applications ? (
          <Card className="md:col-span-3">
            <CardContent className="space-y-2 p-6">
              <h2 className="text-base font-semibold text-[#183F20]">
                Applications
              </h2>
              <p className="whitespace-pre-line text-sm leading-relaxed text-stone-600">
                {product.applications}
              </p>
            </CardContent>
          </Card>
        ) : null}

        {docs.length > 0 ? (
          <Card className="md:col-span-3">
            <CardContent className="space-y-3 p-6">
              <h2 className="text-base font-semibold text-[#183F20]">
                Specification PDFs
              </h2>
              <div className="flex flex-wrap gap-4">
                {docs.map((doc) => (
                  <a
                    key={doc.id}
                    href={doc.file_url}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-2 text-sm font-medium text-[#245C28] hover:underline"
                  >
                    <FileText className="h-4 w-4" />
                    {doc.title}
                  </a>
                ))}
              </div>
            </CardContent>
          </Card>
        ) : null}
      </div>

      {/* Verified Technical Specifications */}
      {displaySpecs.length > 0 ? (
        <Card>
          <CardContent className="p-6">
            <h2 className="mb-4 text-lg font-semibold text-[#183F20]">
              Technical Specifications
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <tbody className="divide-y divide-stone-100">
                  {displaySpecs.map((s) => (
                    <tr key={s.id}>
                      <th className="w-1/3 py-2.5 font-medium text-stone-700">
                        {s.spec_key}
                      </th>
                      <td className="py-2.5 text-stone-900">
                        {s.spec_value} {s.unit || ""}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      ) : null}

      {/* Rich DDGS Details (Applications, Quality, Sustainability & FAQs) */}
      {isDdgs ? (
        <div className="space-y-6">
          <div className="grid gap-5 md:grid-cols-3">
            {[
              {
                title: "Cattle Feed",
                desc: "Enhances milk yield, energy intake, and promotes better overall herd health.",
              },
              {
                title: "Poultry Feed",
                desc: "Supports balanced amino acid intake to improve egg production and growth rates.",
              },
              {
                title: "Aquaculture Feed",
                desc: "Provides digestible protein and essential nutrients for fish and shrimp farming.",
              },
            ].map((app) => (
              <Card key={app.title}>
                <CardContent className="p-5">
                  <div className="flex items-center gap-2 text-[#183F20]">
                    <Sprout className="h-4 w-4 text-[#245C28]" />
                    <h3 className="font-semibold">{app.title}</h3>
                  </div>
                  <p className="mt-2 text-sm text-stone-600">{app.desc}</p>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardContent className="space-y-3 p-6">
                <div className="flex items-center gap-2 text-[#183F20]">
                  <ShieldCheck className="h-5 w-5 text-[#245C28]" />
                  <h3 className="text-lg font-semibold">Quality &amp; Standards</h3>
                </div>
                <ul className="space-y-2.5 text-sm text-stone-700">
                  {[
                    "Concentrated protein content (varies cleanly by batch & grain source).",
                    "Balanced amino acid profile for optimal livestock, poultry, and aqua health.",
                    "Low mycotoxin levels verified through stringent batch quality checks.",
                    "Hygienically processed, dried, and packed in 50 kg PP bags to preserve freshness.",
                  ].map((pt) => (
                    <li key={pt} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#245C28]" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>

            <Card className="bg-[#183F20] text-white">
              <CardContent className="space-y-3 p-6">
                <div className="flex items-center gap-2">
                  <Recycle className="h-5 w-5 text-[#E2B448]" />
                  <h3 className="text-lg font-semibold text-white">
                    Sustainability Impact
                  </h3>
                </div>
                <div className="space-y-2.5 text-xs text-[#F7F7EF]/90 sm:text-sm">
                  <p>
                    <strong className="text-[#E2B448]">Zero Waste Production:</strong>{" "}
                    Converts ethanol co-products into high-value marketable feed.
                  </p>
                  <p>
                    <strong className="text-[#E2B448]">Reduced Import Dependence:</strong>{" "}
                    Supports local feed mills and farmers with domestic grain protein.
                  </p>
                  <p>
                    <strong className="text-[#E2B448]">Lower Carbon Footprint:</strong>{" "}
                    Environmentally responsible alternative to synthetic feed additives.
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardContent className="space-y-4 p-6">
              <div className="flex items-center gap-2 text-[#183F20]">
                <HelpCircle className="h-5 w-5 text-[#245C28]" />
                <h3 className="text-lg font-semibold">
                  Frequently Asked Questions (DDGS)
                </h3>
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                {[
                  {
                    q: "What is DDGS and how is it produced?",
                    a: "DDGS (Distillers Dried Grains with Solubles) is a high-nutrient co-product from grain-based ethanol production in which maize or broken rice is fermented, starch is removed, and the remaining residues are dried with solubles.",
                  },
                  {
                    q: "What are the key nutritional benefits of DDGS?",
                    a: "DDGS offers a concentrated source of protein, fat, fiber, and minerals—around three times the nutrient concentration of the original grain—making it an efficient feed for cattle, poultry, and aquaculture.",
                  },
                  {
                    q: "What quality factors should buyers check when sourcing DDGS?",
                    a: "Buyers should review batch nutrient analysis (protein, amino acids, digestible phosphorus), moisture limits (Max 10% for Rice / Max 12% for Maize), and mycotoxin checks.",
                  },
                  {
                    q: "How does DDGS support sustainability goals?",
                    a: "By upcycling residuals from ethanol manufacturing, DDGS transforms agricultural by-products into high-value feed, reducing waste and lowering environmental footprint.",
                  },
                ].map((faq) => (
                  <div
                    key={faq.q}
                    className="rounded-2xl border border-stone-200 bg-[#F9F9F4] p-4"
                  >
                    <p className="text-sm font-bold text-[#183F20]">{faq.q}</p>
                    <p className="mt-1.5 text-xs leading-relaxed text-stone-600 sm:text-sm">
                      {faq.a}
                    </p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="grid gap-5 md:grid-cols-3">
            {details.applications.map((app) => (
              <Card key={app.title}>
                <CardContent className="p-5">
                  <div className="flex items-center gap-2 text-[#183F20]">
                    <Sprout className="h-4 w-4 text-[#245C28]" />
                    <h3 className="font-semibold">{app.title}</h3>
                  </div>
                  <p className="mt-2 text-sm text-stone-600">{app.desc}</p>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardContent className="space-y-3 p-6">
                <div className="flex items-center gap-2 text-[#183F20]">
                  <ShieldCheck className="h-5 w-5 text-[#245C28]" />
                  <h3 className="text-lg font-semibold">Quality &amp; Standards</h3>
                </div>
                <ul className="space-y-2.5 text-sm text-stone-700">
                  {details.qualityPoints.map((pt) => (
                    <li key={pt} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#245C28]" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>

            <Card className="bg-[#183F20] text-white">
              <CardContent className="space-y-3 p-6">
                <div className="flex items-center gap-2">
                  <Recycle className="h-5 w-5 text-[#E2B448]" />
                  <h3 className="text-lg font-semibold text-white">
                    Partner-Sourced Assurance
                  </h3>
                </div>
                <div className="space-y-2.5 text-xs text-[#F7F7EF]/90 sm:text-sm">
                  <p>
                    <strong className="text-[#E2B448]">Vetted Processing Partners:</strong>{" "}
                    Sourced directly from certified dehydrators and spray-drying facilities across India.
                  </p>
                  <p>
                    <strong className="text-[#E2B448]">Consistent Year-Round Supply:</strong>{" "}
                    Reliable inventory for both B2B contract manufacturing and B2C retail orders.
                  </p>
                  <p>
                    <strong className="text-[#E2B448]">Export-Ready Documentation:</strong>{" "}
                    Supplied with batch COA, FSSAI compliance, and custom palletization on request.
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardContent className="space-y-4 p-6">
              <div className="flex items-center gap-2 text-[#183F20]">
                <HelpCircle className="h-5 w-5 text-[#245C28]" />
                <h3 className="text-lg font-semibold">
                  Frequently Asked Questions
                </h3>
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                {details.faqs.map((faq) => (
                  <div
                    key={faq.q}
                    className="rounded-2xl border border-stone-200 bg-[#F9F9F4] p-4"
                  >
                    <p className="text-sm font-bold text-[#183F20]">{faq.q}</p>
                    <p className="mt-1.5 text-xs leading-relaxed text-stone-600 sm:text-sm">
                      {faq.a}
                    </p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Conversion CTA Banner */}
      <div className="flex flex-col items-start justify-between gap-5 rounded-3xl bg-[#183F20] p-6 text-white shadow-lg sm:flex-row sm:items-center sm:p-8">
        <div className="space-y-1.5">
          <p className="text-xs font-bold uppercase tracking-widest text-[#E2B448]">
            Ready to Order or Request Samples?
          </p>
          <h2 className="font-serif text-xl font-bold text-white sm:text-2xl">
            Get pricing &amp; dispatch details for {product.name}
          </h2>
          <p className="text-xs text-[#F7F7EF]/80 sm:text-sm">
            Share your required quantity (B2B bulk or B2C retail) and our desk will respond promptly.
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap gap-3">
          <Link
            href={quoteHref}
            className="inline-flex items-center gap-2 rounded-xl bg-[#E8DFBE] px-5 py-3 text-sm font-bold text-[#183F20] transition-colors hover:bg-white"
          >
            Request Quotation
            <ArrowRight className="h-4 w-4 text-[#245C28]" />
          </Link>
          <a
            href={whatsappHref}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-xl border border-white/25 px-5 py-3 text-sm font-semibold text-white transition-colors hover:border-[#E2B448] hover:text-[#E2B448]"
          >
            <MessageCircle className="h-4 w-4" />
            WhatsApp
          </a>
        </div>
      </div>

      {/* Product Reviews */}
      <div className="grid items-start gap-8 lg:grid-cols-12">
        {/* Left 5 Cols: Warm Cream Write-a-Review Card */}
        <div className="rounded-3xl border border-[#C6A64B]/30 bg-[#F7F7EF] p-6 shadow-sm sm:p-7 lg:col-span-5">
          <h2 className="font-serif text-xl font-bold text-[#183F20]">
            Write a Review
          </h2>
          <p className="mt-1 text-xs text-stone-600">
            Let other buyers know about quality, aroma, and packaging.
          </p>

          <form onSubmit={handleReviewSubmit} className="mt-5 space-y-4">
            {/* Interactive Star Rating Selector */}
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-[#183F20]/80">
                Your Rating
              </label>
              <div className="flex items-center gap-1.5">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setReviewRating(n)}
                    aria-label={`Rate ${n} stars`}
                    className="cursor-pointer rounded-lg p-1 transition-transform hover:scale-110"
                  >
                    <Star
                      className={`h-6 w-6 ${
                        n <= reviewRating
                          ? "fill-[#E2B448] text-[#E2B448]"
                          : "text-stone-300"
                      }`}
                    />
                  </button>
                ))}
                <span className="ml-2 text-xs font-semibold text-[#183F20]">
                  {reviewRating} / 5
                </span>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-[#183F20]/80">
                Review Headline
              </label>
              <input
                value={reviewTitle}
                onChange={(e) => setReviewTitle(e.target.value)}
                placeholder="e.g. Fresh aroma and fine texture"
                className="w-full rounded-xl border border-[#183F20]/15 bg-white px-4 py-2.5 text-sm text-[#183F20] placeholder:text-stone-400 transition-colors focus:border-[#E2B448] focus:ring-2 focus:ring-[#E2B448]/25 focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-[#183F20]/80">
                Your Review
              </label>
              <textarea
                rows={3}
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                placeholder="Share your experience with this product..."
                className="w-full rounded-xl border border-[#183F20]/15 bg-white px-4 py-2.5 text-sm text-[#183F20] placeholder:text-stone-400 transition-colors focus:border-[#E2B448] focus:ring-2 focus:ring-[#E2B448]/25 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={submittingReview}
              className="w-full cursor-pointer rounded-full bg-[#183F20] py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#245C28] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submittingReview ? "Submitting..." : "Submit Review"}
            </button>
          </form>
        </div>

        {/* Right 7 Cols: Customer Reviews List */}
        <div className="space-y-4 lg:col-span-7">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-2xl font-bold text-[#183F20]">
              Customer Reviews ({reviews.length})
            </h2>
          </div>

          {reviews.length > 0 ? (
            <div className="space-y-4">
              {reviews.map((rev) => (
                <div
                  key={rev.id}
                  className="rounded-2xl border border-stone-200/80 bg-white p-5 shadow-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-serif text-base font-bold text-[#183F20]">
                      {rev.author_name}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#F7F7EF] px-3 py-1 text-xs font-bold text-[#183F20]">
                      <Star className="h-3.5 w-3.5 fill-[#E2B448] text-[#E2B448]" />
                      {rev.rating} / 5
                    </span>
                  </div>
                  {rev.title ? (
                    <p className="mt-2 text-sm font-semibold text-[#183F20]">
                      {rev.title}
                    </p>
                  ) : null}
                  {rev.comment ? (
                    <p className="mt-1 text-xs leading-relaxed text-stone-600 sm:text-sm">
                      {rev.comment}
                    </p>
                  ) : null}
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-[#C6A64B]/50 bg-[#F7F7EF]/50 px-6 py-14 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EEF2E6] text-[#183F20]">
                <Star className="h-5 w-5 text-[#245C28]" />
              </div>
              <p className="mt-3 font-serif text-base font-bold text-[#183F20]">
                No reviews yet
              </p>
              <p className="mt-1 max-w-xs text-xs text-stone-500">
                Be the first to review {product.name} using the form on the left.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
