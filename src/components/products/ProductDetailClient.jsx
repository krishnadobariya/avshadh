"use client";

import Link from "next/link";
import { useState } from "react";
import { FileText, Heart, ShoppingCart, Star } from "lucide-react";
import { toast } from "sonner";
import { useCart } from "@/hooks/useCart";
import { submitReviewAction, toggleWishlistAction } from "@/actions/customer.actions";
import { formatCurrency } from "@/utils/format";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";

export function ProductDetailClient({ product, initialWishlisted = false }) {
  const addItem = useCart((state) => state.addItem);
  const images = product.images || [];
  const variants = product.variants || [];
  const specs = product.specifications || [];
  const tiers = product.pricing_tiers || [];
  const docs = (product.documents || []).filter((d) => d.is_public);
  const reviews = (product.reviews || []).filter((r) => r.is_approved);

  const [activeImage, setActiveImage] = useState(images[0]?.image_url || null);
  const [selectedVariant, setSelectedVariant] = useState(variants[0] || null);
  const [wishlisted, setWishlisted] = useState(initialWishlisted);
  const [togglingWishlist, setTogglingWishlist] = useState(false);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState("");
  const [reviewComment, setReviewComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);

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

  function handleAddToCart() {
    const itemToAdd = selectedVariant
      ? {
          id: `${product.id}:${selectedVariant.id}`,
          slug: product.slug,
          name: `${product.name} (${selectedVariant.label})`,
          retail_price: Number(selectedVariant.b2c_price),
          currency: selectedVariant.currency || "INR",
          unit: selectedVariant.unit || "Pack",
          image_url: activeImage,
        }
      : product;

    addItem(itemToAdd, 1);
    toast.success(`${itemToAdd.name} added to cart`);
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
            {product.moq ? (
              <Badge tone="amber">B2B MOQ: {product.moq}</Badge>
            ) : null}
          </div>

          <h1 className="text-3xl font-bold text-[#183F20] sm:text-4xl">
            {product.name}
          </h1>

          {product.short_description ? (
            <p className="text-base text-stone-600">{product.short_description}</p>
          ) : null}

          {/* Available Sizes / Variants */}
          {variants.length > 0 ? (
            <div className="space-y-2.5 pt-2">
              <p className="text-sm font-semibold text-stone-800">
                Available Sizes
              </p>
              <div className="flex flex-wrap gap-2">
                {variants.map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => setSelectedVariant(v)}
                    className={`rounded-lg border px-3.5 py-2 text-sm font-medium transition-colors cursor-pointer ${
                      selectedVariant?.id === v.id
                        ? "border-[#245C28] bg-[#245C28] text-white"
                        : "border-stone-300 bg-white text-stone-800 hover:bg-[#F7F7EF]"
                    }`}
                  >
                    {v.label} ({v.pack_size} {v.unit})
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          {/* Price where applicable */}
          {selectedVariant ? (
            <div className="rounded-xl border border-stone-200 bg-[#F7F7EF] p-4">
              <p className="text-xs font-medium uppercase tracking-wider text-stone-500">
                Retail Price
              </p>
              <p className="mt-1 text-2xl font-bold text-[#183F20]">
                {formatCurrency(
                  selectedVariant.b2c_price,
                  selectedVariant.currency || "INR"
                )}
                <span className="ml-2 text-sm font-normal text-stone-600">
                  / {selectedVariant.label}
                </span>
              </p>
            </div>
          ) : null}

          {/* Actions */}
          <div className="flex flex-wrap gap-3 pt-2">
            {product.is_b2c_enabled && (selectedVariant || product.retail_price !== null) ? (
              <Button size="lg" onClick={handleAddToCart}>
                <ShoppingCart className="h-4 w-4" />
                Add to Cart
              </Button>
            ) : null}

            <Link
              href={`/wholesale?product=${encodeURIComponent(product.name)}#quote-form`}
            >
              <Button size="lg" variant="secondary">
                Request Quotation
              </Button>
            </Link>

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
                className={`h-4 w-4 ${
                  wishlisted ? "text-rose-600" : ""
                }`}
              />
              {wishlisted ? "In Wishlist" : "Wishlist"}
            </button>
          </div>
        </div>
      </div>

      {/* Product Description, Packaging & Applications */}
      <div className="grid gap-6 md:grid-cols-3">
        {product.description ? (
          <Card className="md:col-span-3">
            <CardContent className="space-y-2 p-6">
              <h2 className="text-lg font-semibold text-[#183F20]">
                Product Description
              </h2>
              <p className="whitespace-pre-line text-sm leading-relaxed text-stone-700">
                {product.description}
              </p>
            </CardContent>
          </Card>
        ) : null}

        {product.applications ? (
          <Card>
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

        {product.packaging_details ? (
          <Card>
            <CardContent className="space-y-2 p-6">
              <h2 className="text-base font-semibold text-[#183F20]">
                Packaging
              </h2>
              <p className="whitespace-pre-line text-sm leading-relaxed text-stone-600">
                {product.packaging_details}
              </p>
            </CardContent>
          </Card>
        ) : null}

        {docs.length > 0 ? (
          <Card>
            <CardContent className="space-y-3 p-6">
              <h2 className="text-base font-semibold text-[#183F20]">
                Specification PDFs
              </h2>
              <div className="space-y-2">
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
      {specs.length > 0 ? (
        <Card>
          <CardContent className="p-6">
            <h2 className="mb-4 text-lg font-semibold text-[#183F20]">
              Verified Technical Specifications
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <tbody className="divide-y divide-stone-100">
                  {specs.map((s) => (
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

      {/* B2B Pricing Slabs */}
      {tiers.length > 0 ? (
        <Card>
          <CardContent className="p-6">
            <h2 className="mb-4 text-lg font-semibold text-[#183F20]">
              Wholesale Price Slabs (B2B)
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-stone-200 text-xs uppercase text-stone-500">
                  <tr>
                    <th className="py-2">Quantity Range</th>
                    <th className="py-2">Price per Unit</th>
                    <th className="py-2">Incoterm</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {tiers.map((tier) => (
                    <tr key={tier.id}>
                      <td className="py-2.5 text-stone-800">
                        {tier.min_qty}
                        {tier.max_qty ? ` – ${tier.max_qty}` : "+"} {tier.unit}
                      </td>
                      <td className="py-2.5 font-semibold text-[#183F20]">
                        {formatCurrency(tier.price_per_unit, tier.currency || "INR")} / {tier.unit}
                      </td>
                      <td className="py-2.5 text-stone-600">
                        {tier.incoterm || "Ex-Works / FOB"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      ) : null}

      {/* Product Reviews */}
      <div className="grid items-start gap-8 lg:grid-cols-12">
        {/* Left 5 Cols: Warm Cream Write-a-Review Card */}
        <div className="rounded-3xl border border-[#C6A64B]/30 bg-[#F7F7EF] p-6 shadow-sm sm:p-7 lg:col-span-5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-[#183F20]">
            <Star className="h-3.5 w-3.5 fill-[#E2B448] text-[#E2B448]" />
            Share Feedback
          </span>
          <h2 className="mt-3 font-serif text-xl font-bold text-[#183F20]">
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
