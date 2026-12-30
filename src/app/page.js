import { Suspense } from "react";
import { HeroBanner } from "@/components/home/HeroBanner";
import { CompanyIntro } from "@/components/home/CompanyIntro";
import { ProductCategoriesSection } from "@/components/home/ProductCategoriesSection";
import { IngredientShowcaseSection } from "@/components/home/IngredientShowcaseSection";
import { FeaturedProductsSection } from "@/components/home/FeaturedProductsSection";
import { ChannelsSection } from "@/components/home/ChannelsSection";
import { IndustriesAndTestimonialsSection } from "@/components/home/IndustriesAndTestimonialsSection";
import { buildPageMetadata } from "@/lib/seo";

export async function generateMetadata() {
  "use cache";
  return buildPageMetadata({
    path: "/",
    title: "AVSHDH ORGANICS | DDGS, Dehydrated Powders & Organic Ingredients",
    description:
      "International B2B and B2C supplier of DDGS, dehydrated onion powder, tomato powder, garlic powder, ginger powder, and bulk food ingredients.",
  });
}

export default function HomePage() {
  return (
    <div>
      <HeroBanner />
      <CompanyIntro />
      <IngredientShowcaseSection />
      <Suspense fallback={<div className="bg-white py-16 sm:py-20" />}>
        <ProductCategoriesSection />
      </Suspense>
      <FeaturedProductsSection />
      <ChannelsSection />
      <IndustriesAndTestimonialsSection />
    </div>
  );
}
