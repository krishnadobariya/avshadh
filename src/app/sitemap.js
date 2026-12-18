import { siteConfig } from "@/config/site";
import { getPublicSitemapProducts } from "@/lib/seo";

const STATIC_ROUTES = [
  "",
  "/about",
  "/products",
  "/shop",
  "/wholesale",
  "/our-process",
  "/quality",
  "/contact",
  "/ddgs-supplier",
  "/ddgs-exporter",
  "/onion-powder-supplier",
  "/tomato-powder-supplier",
  "/garlic-powder-supplier",
  "/vegetable-powder-supplier",
  "/bulk-food-ingredients-supplier",
];

export default async function sitemap() {
  const baseUrl = siteConfig.url.replace(/\/$/, "");
  const staticEntries = STATIC_ROUTES.map((route) => ({
    url: `${baseUrl}${route}`,
    changeFrequency: route === "" ? "daily" : "weekly",
    priority: route === "" ? 1.0 : 0.8,
  }));

  let productEntries = [];
  try {
    const products = await getPublicSitemapProducts();
    productEntries = (products || []).map((p) => ({
      url: `${baseUrl}/products/${p.slug}`,
      lastModified: p.updated_at ? new Date(p.updated_at) : undefined,
      changeFrequency: "weekly",
      priority: 0.9,
    }));
  } catch {
    productEntries = [];
  }

  return [...staticEntries, ...productEntries];
}
