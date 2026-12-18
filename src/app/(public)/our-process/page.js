import { Suspense } from "react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Container } from "@/components/ui/Container";
import { Card, CardContent } from "@/components/ui/Card";
import { LoadingState } from "@/components/ui/StateFeedback";
import { ProcessVideoCard } from "@/components/process/ProcessVideoCard";
import {
  getProcessCategories,
  getPublishedProcessVideos,
} from "@/services/process.service";

export const metadata = {
  title: "Our Process",
};

const PROCESS_SECTIONS = [
  {
    slug: "ddgs-sourcing-and-supply",
    title: "DDGS Sourcing & Supply Process",
    summary:
      "Sourcing grain-based Distillers Dried Grains with Solubles (DDGS) from vetted distilleries, verifying protein and moisture parameters, and coordinating bulk dispatch.",
  },
  {
    slug: "vegetable-powder-production",
    title: "Vegetable Powder Production Process",
    summary:
      "Partnered dehydration and milling workflows for onion, tomato, garlic, ginger, beetroot, carrot, and spinach powders.",
  },
  {
    slug: "raw-material-selection",
    title: "Raw Material Selection",
    summary:
      "Procurement and visual screening of farm produce and grain co-products for maturity, soundness, and cleanliness.",
  },
  {
    slug: "cleaning-and-preparation",
    title: "Cleaning & Preparation",
    summary:
      "Thorough washing, peeling, trimming, and uniform slicing to prepare raw produce for even dehydration.",
  },
  {
    slug: "dehydration",
    title: "Dehydration",
    summary:
      "Controlled moisture removal designed to preserve natural color, aroma, and shelf stability without unnecessary additives.",
  },
  {
    slug: "grinding",
    title: "Grinding",
    summary:
      "Precision milling of dried flakes and granules into consistent powder grades for retail and industrial blending.",
  },
  {
    slug: "sieving",
    title: "Sieving",
    summary:
      "Multi-stage mesh sieving to achieve uniform particle size distribution and remove oversized particles.",
  },
  {
    slug: "quality-inspection",
    title: "Quality Inspection",
    summary:
      "Batch-level moisture, color, aroma, and packaging integrity checks prior to release.",
  },
  {
    slug: "packaging",
    title: "Packaging",
    summary:
      "Moisture-barrier inner liners, 25kg/50kg multi-wall kraft or PP sacks for B2B, and sealed pouches for B2C retail.",
  },
  {
    slug: "storage-and-dispatch",
    title: "Storage & Dispatch",
    summary:
      "Dry, palletized storage and coordinated domestic transport or export container loading.",
  },
];

async function ProcessVideosList() {
  const [videosRes, categoriesRes] = await Promise.all([
    getPublishedProcessVideos(),
    getProcessCategories(),
  ]);

  const videos = videosRes.data || [];
  const categoriesBySlug = new Map(
    (categoriesRes.data || []).map((c) => [c.slug, c.id])
  );

  return (
    <div className="space-y-10">
      {PROCESS_SECTIONS.map((section, idx) => {
        const catId = categoriesBySlug.get(section.slug);
        const sectionVideos = videos.filter(
          (v) =>
            v.process_categories?.slug === section.slug ||
            (catId && v.process_category_id === catId)
        );

        return (
          <Card key={section.slug}>
            <CardContent className="space-y-5 p-6 sm:p-8">
              <div className="space-y-2">
                <span className="text-xs font-bold uppercase tracking-widest text-[#C6A64B]">
                  Stage {String(idx + 1).padStart(2, "0")}
                </span>
                <h2 className="text-2xl font-bold text-[#183F20]">
                  {section.title}
                </h2>
                <p className="max-w-3xl text-sm leading-relaxed text-stone-600">
                  {section.summary}
                </p>
              </div>

              {sectionVideos.length > 0 ? (
                <div className="grid gap-6 md:grid-cols-2">
                  {sectionVideos.map((video) => (
                    <ProcessVideoCard key={video.id} video={video} />
                  ))}
                </div>
              ) : null}
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}

export default function OurProcessPage() {
  return (
    <div>
      <PageHeader
        badge="Our Process"
        title="DDGS Supply & Vegetable Powder Processing"
        description="Transparent overview of how AVSHDH ORGANICS coordinates sourcing, dehydration, milling, quality checks, packaging, and dispatch."
      />
      <Container className="py-12">
        <Suspense fallback={<LoadingState label="Loading process stages & videos..." />}>
          <ProcessVideosList />
        </Suspense>
      </Container>
    </div>
  );
}
