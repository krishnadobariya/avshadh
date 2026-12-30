import { SEO_LANDING_PAGES } from "@/config/seo-pages";
import { buildPageMetadata } from "@/lib/seo";
import { SeoLandingPage } from "@/components/seo/SeoLandingPage";

const page = SEO_LANDING_PAGES["tomato-powder-supplier"];

export async function generateMetadata() {
  "use cache";
  return buildPageMetadata({
    path: page.path,
    title: page.metaTitle,
    description: page.metaDescription,
  });
}

export default function TomatoPowderSupplierPage() {
  return <SeoLandingPage page={page} />;
}
