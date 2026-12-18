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

export function ProductDetailClient({ product }) {
  const addItem = useCart((state) => state.addItem);
  const images = product.images || [];
  const variants = product.variants || [];
  const specs = product.specifications || [];
  const tiers = product.pricing_tiers || [];
  const docs = (product.documents || []).filter((d) => d.is_public);
  const reviews = (product.reviews || []).filter((r) => r.is_approved);

  const [activeImage, setActiveImage] = useState(images[0]?.image_url || null);
  const [selectedVariant, setSelectedVariant] = useState(variants[0] || null);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState("");
  const [reviewComment, setReviewComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);

  async function handleWishlist() {
    const res = await toggleWishlistAction(product.id);
    if (!res.ok) {
      toast.error(res.error || "Please sign in to save items to your wishlist.");
      return;
    }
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

            <Button size="lg" variant="outline" onClick={handleWishlist}>
              <Heart className="h-4 w-4" />
              Wishlist
            </Button>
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
      <Card>
        <CardContent className="space-y-6 p-6">
          <h2 className="text-lg font-semibold text-[#183F20]">
            Customer Reviews ({reviews.length})
          </h2>

          {reviews.length > 0 ? (
            <div className="space-y-4">
              {reviews.map((rev) => (
                <div key={rev.id} className="rounded-lg border border-stone-200 p-4">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-stone-900">
                      {rev.author_name}
                    </span>
                    <span className="inline-flex items-center gap-1 text-sm font-medium text-[#C6A64B]">
                      <Star className="h-4 w-4 fill-current" />
                      {rev.rating}/5
                    </span>
                  </div>
                  {rev.title ? (
                    <p className="mt-1 text-sm font-medium text-stone-800">
                      {rev.title}
                    </p>
                  ) : null}
                  {rev.comment ? (
                    <p className="mt-1 text-sm text-stone-600">{rev.comment}</p>
                  ) : null}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-stone-500">
              No reviews yet. Be the first to review this product.
            </p>
          )}

          <form onSubmit={handleReviewSubmit} className="grid gap-3 border-t border-stone-100 pt-4 sm:grid-cols-2">
            <select
              value={reviewRating}
              onChange={(e) => setReviewRating(Number(e.target.value))}
              className="rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm"
            >
              {[5, 4, 3, 2, 1].map((n) => (
                <option key={n} value={n}>
                  {n} Star{n > 1 ? "s" : ""}
                </option>
              ))}
            </select>
            <input
              value={reviewTitle}
              onChange={(e) => setReviewTitle(e.target.value)}
              placeholder="Review headline"
              className="rounded-lg border border-stone-300 px-3 py-2 text-sm"
            />
            <textarea
              rows={2}
              value={reviewComment}
              onChange={(e) => setReviewComment(e.target.value)}
              placeholder="Share your experience..."
              className="rounded-lg border border-stone-300 px-3 py-2 text-sm sm:col-span-2"
            />
            <div className="sm:col-span-2">
              <Button type="submit" size="sm" disabled={submittingReview}>
                {submittingReview ? "Submitting..." : "Submit Review"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
