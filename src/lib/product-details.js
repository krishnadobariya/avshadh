import { AVSHDH_PRODUCT_RANGE } from "@/config/product-catalog";

const CATEGORY_PROFILES = {
  "Vegetable & Spice Powders": {
    shelfLife: "18–24 Months (Cool, dry storage)",
    moisture: "< 6.0% Max",
    purity: "100% Pure · No Artificial Colors or Preservatives",
    packaging:
      "Bulk Supply: 25 kg multi-wall kraft paper bags with food-grade LDPE inner liner.\nCustom OEM / Export: Palletized bulk sacks and custom industrial pack sizes available.",
    applications: [
      {
        title: "Food Manufacturers & Spice Blends",
        desc: "Delivers uniform pungency, aroma, and free-flowing dispersion in dry seasoning mixes, snacks, and curry blends.",
      },
      {
        title: "Sauces, Gravies & Ready-to-Eat",
        desc: "Rehydrates rapidly in soups, marinades, dips, and instant food formulations with zero peeling waste.",
      },
      {
        title: "Hotels, Catering & Nutraceuticals",
        desc: "Consistent year-round flavor, aroma, and extended shelf stability for commercial hotels and herbal/nutraceutical blends.",
      },
    ],
    qualityPoints: [
      "Hygienically dehydrated and precision-milled to uniform 80–100 mesh particle size.",
      "Zero added anti-caking agents, synthetic dyes, or artificial preservatives.",
      "Batch-verified for moisture, microbiology, and aroma retention before dispatch.",
      "Packed in moisture-barrier food-grade liners to preserve natural essential oils.",
    ],
    faqs: [
      {
        q: "What mesh size is available for bulk orders?",
        a: "Standard supply is 80–100 mesh fine powder. Custom granulation or flakes can be arranged for bulk B2B contracts.",
      },
      {
        q: "Do you supply both B2B bulk sacks and B2C retail packs?",
        a: "Yes. We dispatch 25 kg bulk food-grade kraft bags for manufacturers/exporters as well as resealable retail pouches.",
      },
      {
        q: "Are COA and FSSAI/export documents provided?",
        a: "Yes. Certificate of Analysis (COA), FSSAI compliance, and phytosanitary/export documentation are provided with bulk shipments.",
      },
      {
        q: "How can I request a sample or price quote?",
        a: "Click Request Quotation or WhatsApp Quick Order on this page with your required quantity and destination.",
      },
    ],
  },
  "Fruit & Botanical Powders": {
    shelfLife: "12–18 Months (Cool, dry storage)",
    moisture: "< 5.0% Max",
    purity: "Natural Fruit & Botanical Solids · Clean Label",
    packaging:
      "Bulk Supply: 20–25 kg HDPE drums or multi-wall kraft bags with moisture-barrier inner liner.\nCustom Export: Moisture-proof bulk drums and custom OEM packaging available.",
    applications: [
      {
        title: "Food, Beverage & Instant Mixes",
        desc: "High solubility and vibrant natural fruit notes for food manufacturers, premixes, smoothies, and flavored drinks.",
      },
      {
        title: "Cosmetics & Personal Care",
        desc: "Natural vitamin-rich botanical and fruit extracts suited for face masks, cleansers, scrubs, and herbal skincare.",
      },
      {
        title: "Pharmaceutical & Nutraceutical Blends",
        desc: "Retains key phytonutrients and vitamin profiles suited for wellness formulations, tablets, and herbal supplements.",
      },
    ],
    qualityPoints: [
      "Processed via gentle spray-drying or controlled sun/air dehydration to protect delicate fruit notes.",
      "Free-flowing powder engineered for smooth blending in dry mixes and liquid beverages.",
      "Stringent batch checks for moisture, solubility, and microbial safety.",
      "Airtight food-grade packaging prevents clumping and preserves natural aroma.",
    ],
    faqs: [
      {
        q: "Is spray-dried powder water soluble?",
        a: "Yes. Our SD fruit powders are engineered for rapid dispersion and clean solubility in cold and ambient beverages.",
      },
      {
        q: "Can I order small retail packs or sample batches first?",
        a: "Yes. Both B2C retail packs and B2B evaluation samples are available—submit an enquiry or message us on WhatsApp.",
      },
      {
        q: "How should fruit powders be stored?",
        a: "Keep sealed in a cool, dry place away from direct humidity to maintain free-flowing texture and flavor.",
      },
      {
        q: "Do you support private-label or custom packaging?",
        a: "Yes. Custom pack sizes and export palletization are available for recurring wholesale buyers.",
      },
    ],
  },
  "Root & Leaf Powders": {
    shelfLife: "18–24 Months (Cool, dry storage)",
    moisture: "< 6.5% Max",
    purity: "100% Pure Plant Origin · Clean & Unadulterated",
    packaging:
      "Bulk Supply: 25 kg multi-wall kraft bags with food-grade inner liner.\nCustom Export: Palletized bulk sacks and industrial OEM packs available.",
    applications: [
      {
        title: "Food Manufacturers & Bakery",
        desc: "Natural thickening, binding, and fiber enrichment for breads, baby foods, soups, and savory snacks.",
      },
      {
        title: "Cosmetic & Herbal Formulations",
        desc: "Fine, pure plant powders widely used in natural skincare, hair care, and herbal cosmetic formulations.",
      },
      {
        title: "Pharmaceutical & Nutraceuticals",
        desc: "Nutrient-dense leaf and root powders preserving natural chlorophyll, minerals, and resistant starch for supplements.",
      },
    ],
    qualityPoints: [
      "Sourced from vetted partner farms and gently dried to lock in natural color and nutrition.",
      "Finely milled for smooth mouthfeel and easy incorporation into dry or wet recipes.",
      "Tested for heavy metals, moisture limits, and foreign matter before packing.",
      "Hygienic food-grade packaging protects against light and humidity.",
    ],
    faqs: [
      {
        q: "Are any fillers or starches added to these powders?",
        a: "No. Our root and leaf powders are 100% single-ingredient plant powders without artificial fillers.",
      },
      {
        q: "Are these suitable for infant food and bakery premixes?",
        a: "Yes. Our Grade A+ raw banana, sweet potato, and potato powders are widely used in bakery and nutrition applications.",
      },
      {
        q: "What pack sizes can I order?",
        a: "You can enquire for B2C retail pouches (250g–1 kg) or B2B bulk 25 kg bags.",
      },
      {
        q: "How quickly are orders dispatched?",
        a: "Standard stock items dispatch promptly across India, with export container schedules coordinated per destination.",
      },
    ],
  },
};

export function getEnrichedProductDetails(product) {
  const slug = String(product?.slug || "").toLowerCase();
  const catalogMatch = AVSHDH_PRODUCT_RANGE.find((item) => item.slug === slug);
  const categoryName =
    product?.category || catalogMatch?.category || "Vegetable & Spice Powders";
  const profile =
    CATEGORY_PROFILES[categoryName] || CATEGORY_PROFILES["Vegetable & Spice Powders"];

  const freshSource = catalogMatch?.freshSource || "Selected Farm Produce";
  const convertedForm = catalogMatch?.convertedForm || "Fine Dehydrated Powder";
  const grade = catalogMatch?.grade || "Export & Retail Grade";
  const pack = catalogMatch?.pack || "25 kg Bulk & Retail";

  const summary =
    product?.short_description ||
    `Pure ${product?.name || "organic ingredient"} processed from ${freshSource.toLowerCase()} into ${convertedForm.toLowerCase()} for food manufacturers, cosmetic, pharmaceutical & nutraceutical companies, and hotels.`;

  const description =
    product?.description ||
    `${product?.name || "This ingredient"} by AVSHDH ORGANICS is sourced from vetted partner processors and converted from ${freshSource.toLowerCase()} into ${convertedForm.toLowerCase()}. Designed for consistent aroma, color, and flowability, it serves food manufacturers, cosmetic brands, pharmaceutical & nutraceutical companies, and hotels in 25 kg bulk bags.`;

  const specs = [
    { id: "spec-source", spec_key: "Raw Material Source", spec_value: freshSource, unit: "" },
    { id: "spec-form", spec_key: "Form / Particle Size", spec_value: convertedForm, unit: "" },
    { id: "spec-grade", spec_key: "Grade", spec_value: grade, unit: "" },
    { id: "spec-moisture", spec_key: "Moisture Content", spec_value: profile.moisture, unit: "" },
    { id: "spec-purity", spec_key: "Purity", spec_value: profile.purity, unit: "" },
    { id: "spec-shelf", spec_key: "Shelf Life", spec_value: profile.shelfLife, unit: "" },
    { id: "spec-pack", spec_key: "Packaging Options", spec_value: pack, unit: "" },
    {
      id: "spec-origin",
      spec_key: "Origin",
      spec_value: product?.origin_country || "India",
      unit: "",
    },
  ];

  const highlights = [
    { label: "Grade", value: grade },
    { label: "Form", value: convertedForm },
    { label: "Supply", value: pack },
    { label: "Shelf Life", value: profile.shelfLife.split(" (")[0] },
  ];

  return {
    summary,
    description,
    packaging: product?.packaging_details || profile.packaging,
    applications: profile.applications,
    qualityPoints: profile.qualityPoints,
    faqs: profile.faqs,
    specs,
    highlights,
    grade,
    convertedForm,
  };
}
