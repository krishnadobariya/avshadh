-- ============================================================================
-- Seed AVSHDH ORGANICS 4 Categories + 17 Products (B2C Retail + Global Export)
-- Safe to re-run (idempotent via ON CONFLICT)
-- ============================================================================

-- 1. Categories
INSERT INTO public.categories (name, slug, description, sort_order, is_active)
VALUES
  ('Vegetable & Spice Powders', 'vegetable-spice-powders', 'Dehydrated and spray-dried onion, garlic, ginger, and tomato powders.', 1, TRUE),
  ('Fruit & Botanical Powders', 'fruit-botanical-powders', 'Aamchur, Amla, SD Orange, and SD Mango powders.', 2, TRUE),
  ('Root & Leaf Powders', 'root-leaf-powders', 'Sweet potato, potato, moringa leaf, and raw banana powders.', 3, TRUE),
  ('Animal Feed (DDGS)', 'animal-feed-ddgs', 'High-protein Corn & Rice DDGS for cattle, poultry, and aquaculture.', 4, TRUE)
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  description = EXCLUDED.description,
  sort_order = EXCLUDED.sort_order,
  is_active = TRUE;

-- 2. Products (all 17 items enabled for both B2C Retail and Global Export / B2B)
WITH cat AS (
  SELECT id, slug FROM public.categories
),
seed_products AS (
  SELECT * FROM (VALUES
    ('dehydrated-garlic-powder-regular', 'Dehydrated Garlic Powder (Regular)', 'vegetable-spice-powders', 'AVSHDH-GAR-REG', 'Regular Grade · 80–100 Mesh Powder from Fresh Garlic Cloves', 'Pure dehydrated garlic powder milled to 80–100 mesh for seasoning blends, sauces, and bulk export.', TRUE, TRUE, TRUE, TRUE, 1.000, 'Metric Ton'::public.unit_type, '/images/single-garlic.jpg', 250, 149.00, 500, 279.00, 1000, 520.00),
    ('dehydrated-garlic-powder-grade-a-plus', 'Dehydrated Garlic Powder (Grade A+)', 'vegetable-spice-powders', 'AVSHDH-GAR-APLUS', 'Grade A+ · Premium Fine Powder from Selected Garlic Cloves', 'Export-grade A+ dehydrated garlic powder with high allicin aroma and low moisture.', TRUE, TRUE, TRUE, TRUE, 1.000, 'Metric Ton'::public.unit_type, '/images/single-garlic.jpg', 250, 189.00, 500, 349.00, 1000, 650.00),
    ('dehydrated-white-onion-powder', 'Dehydrated White Onion Powder', 'vegetable-spice-powders', 'AVSHDH-WON-REG', 'Pure White Grade · 80–100 Mesh Powder from Fresh White Onions', 'Clean-aroma dehydrated white onion powder for soups, snacks, and food processing.', TRUE, TRUE, TRUE, TRUE, 1.000, 'Metric Ton'::public.unit_type, '/images/single-white-onion.jpg', 250, 139.00, 500, 259.00, 1000, 480.00),
    ('dehydrated-red-onion-powder', 'Dehydrated Red Onion Powder', 'vegetable-spice-powders', 'AVSHDH-RON-REG', 'Pure Red Grade · 80–100 Mesh Powder from Fresh Red Onions', 'Rich-flavor dehydrated red onion powder packed in 25 kg bulk sacks and retail pouches.', TRUE, FALSE, TRUE, TRUE, 1.000, 'Metric Ton'::public.unit_type, '/images/prod-garlic-onion-ginger.jpg', 250, 135.00, 500, 249.00, 1000, 460.00),
    ('dehydrated-ginger-powder', 'Dehydrated Ginger Powder', 'vegetable-spice-powders', 'AVSHDH-GIN-REG', '80–100 Mesh · Aromatic Fine Milled Powder from Fresh Ginger Rhizomes', 'Warm, aromatic dehydrated ginger powder for beverages, spice mixes, and export.', TRUE, FALSE, TRUE, TRUE, 1.000, 'Metric Ton'::public.unit_type, '/images/single-ginger.jpg', 250, 199.00, 500, 379.00, 1000, 710.00),
    ('aamchur-kaccha-aam-powder', 'Aamchur (Kaccha Aam) Powder', 'fruit-botanical-powders', 'AVSHDH-AAM-BOT', 'Tangy Natural Grade · Sun-Dried Aamchur from Raw Green Mangoes', 'Tangy raw mango powder milled cleanly for chutneys, masalas, and snack seasoning.', TRUE, FALSE, TRUE, TRUE, 1.000, 'Metric Ton'::public.unit_type, '/images/single-aamchur.jpg', 250, 169.00, 500, 319.00, 1000, 590.00),
    ('sd-orange-powder', 'SD Orange Powder', 'fruit-botanical-powders', 'AVSHDH-ORA-SD', 'Spray-Dried (SD) Powder from Fresh Ripe Oranges', 'Free-flowing spray-dried orange powder for beverages, bakery, and nutraceuticals.', TRUE, FALSE, TRUE, TRUE, 1.000, 'Metric Ton'::public.unit_type, '/images/prod-fruits-powder.jpg', 250, 229.00, 500, 429.00, 1000, 790.00),
    ('amla-powder', 'Amla Powder', 'fruit-botanical-powders', 'AVSHDH-AML-BOT', 'Pure Vitamin-Rich Dehydrated Amla Powder from Fresh Indian Gooseberry', 'Nutrient-dense Indian gooseberry powder for herbal blends and health formulations.', TRUE, FALSE, TRUE, TRUE, 1.000, 'Metric Ton'::public.unit_type, '/images/prod-fruits-powder.jpg', 250, 149.00, 500, 279.00, 1000, 510.00),
    ('sd-mango-powder', 'SD Mango Powder', 'fruit-botanical-powders', 'AVSHDH-MAN-SD', 'Spray-Dried (SD) Powder from Ripe Indian Mangoes', 'Sweet ripe mango spray-dried powder ideal for dairy, desserts, and beverage mixes.', TRUE, FALSE, TRUE, TRUE, 1.000, 'Metric Ton'::public.unit_type, '/images/prod-fruits-powder.jpg', 250, 239.00, 500, 449.00, 1000, 840.00),
    ('dehydrated-sweet-potato-powder', 'Dehydrated Sweet Potato Powder', 'root-leaf-powders', 'AVSHDH-SWP-REG', 'Natural Root Grade · Fine Milled Powder from Fresh Sweet Potatoes', 'Gluten-free sweet potato flour/powder for baby food, bakery, and clean-label mixes.', TRUE, FALSE, TRUE, TRUE, 1.000, 'Metric Ton'::public.unit_type, '/images/prod-root-moringa.jpg', 250, 159.00, 500, 299.00, 1000, 560.00),
    ('dehydrated-potato-powder-regular', 'Dehydrated Potato Powder (Regular)', 'root-leaf-powders', 'AVSHDH-POT-REG', 'Regular Grade · Dehydrated Powder from Fresh Farm Potatoes', 'Consistent dehydrated potato powder for extruded snacks, soups, and foodservice.', TRUE, FALSE, TRUE, TRUE, 1.000, 'Metric Ton'::public.unit_type, '/images/prod-root-moringa.jpg', 250, 129.00, 500, 239.00, 1000, 440.00),
    ('dehydrated-potato-powder-grade-a-plus', 'Dehydrated Potato Powder (Grade A+)', 'root-leaf-powders', 'AVSHDH-POT-APLUS', 'Grade A+ · Premium Fine Powder from Selected Farm Potatoes', 'Ultra-fine Grade A+ dehydrated potato powder for export snack manufacturing.', TRUE, FALSE, TRUE, TRUE, 1.000, 'Metric Ton'::public.unit_type, '/images/process-dehydration.jpg', 250, 169.00, 500, 319.00, 1000, 590.00),
    ('sd-tomato-powder', 'SD Tomato Powder', 'vegetable-spice-powders', 'AVSHDH-TOM-SD', 'Spray-Dried (SD) Powder from Vine-Ripened Tomatoes', 'Vibrant red spray-dried tomato powder for ketchups, seasonings, and instant soups.', TRUE, FALSE, TRUE, TRUE, 1.000, 'Metric Ton'::public.unit_type, '/images/prod-tomato-powder.jpg', 250, 199.00, 500, 379.00, 1000, 720.00),
    ('moringa-powder', 'Moringa Powder', 'root-leaf-powders', 'AVSHDH-MOR-BOT', 'Nutrient-Dense Green · Shade-Dried Leaf Powder from Fresh Moringa Leaves', 'Bright green shade-dried moringa leaf powder for superfood blends and exports.', TRUE, FALSE, TRUE, TRUE, 1.000, 'Metric Ton'::public.unit_type, '/images/prod-root-moringa.jpg', 250, 189.00, 500, 359.00, 1000, 680.00),
    ('raw-banana-powder-grade-a-plus', 'Raw Banana Powder (Grade A+)', 'root-leaf-powders', 'AVSHDH-BAN-APLUS', 'Grade A+ · Pure Fine Powder from Raw Green Bananas', 'Unripe green banana powder rich in resistant starch for nutrition and baby foods.', TRUE, FALSE, TRUE, TRUE, 1.000, 'Metric Ton'::public.unit_type, '/images/prod-root-moringa.jpg', 250, 179.00, 500, 339.00, 1000, 640.00),
    ('corn-ddgs', 'Corn DDGS', 'animal-feed-ddgs', 'AVSHDH-DDGS-CORN', 'High-Protein Feed Grade · Dried Distillers Grains from Golden Corn Grain', 'High-protein Corn DDGS cattle, poultry, and aquaculture feed in 50 kg PP sacks and container loads.', TRUE, TRUE, TRUE, TRUE, 5.000, 'Metric Ton'::public.unit_type, '/images/about-ddgs-grain.jpg', 5000, 290.00, 25000, 1250.00, NULL::INTEGER, NULL::NUMERIC),
    ('rice-ddgs', 'Rice DDGS', 'animal-feed-ddgs', 'AVSHDH-DDGS-RICE', 'High-Protein Feed Grade · Dried Distillers Grains from Indian Rice Grain', 'High-protein Rice DDGS feed ingredient packed in 50 kg PP sacks for domestic and export mills.', TRUE, FALSE, TRUE, TRUE, 5.000, 'Metric Ton'::public.unit_type, '/images/wholesale-packaging.jpg', 5000, 280.00, 25000, 1190.00, NULL::INTEGER, NULL::NUMERIC)
  ) AS t(slug, name, cat_slug, sku, short_description, description, is_published, is_featured, is_b2c_enabled, is_b2b_enabled, moq, moq_unit, image_url, p1_g, p1_price, p2_g, p2_price, p3_g, p3_price)
),
upserted AS (
  INSERT INTO public.products (
    category_id, name, slug, sku, short_description, description,
    origin_country, is_published, is_featured, is_b2c_enabled, is_b2b_enabled,
    b2b_min_order_qty, b2b_min_order_unit
  )
  SELECT
    cat.id, s.name, s.slug, s.sku, s.short_description, s.description,
    'India', s.is_published, s.is_featured, s.is_b2c_enabled, s.is_b2b_enabled,
    s.moq, s.moq_unit
  FROM seed_products s
  JOIN cat ON cat.slug = s.cat_slug
  ON CONFLICT (slug) DO UPDATE SET
    category_id = EXCLUDED.category_id,
    name = EXCLUDED.name,
    short_description = EXCLUDED.short_description,
    description = EXCLUDED.description,
    is_published = TRUE,
    is_b2c_enabled = EXCLUDED.is_b2c_enabled,
    is_b2b_enabled = EXCLUDED.is_b2b_enabled
  RETURNING id, slug
)
INSERT INTO public.product_images (product_id, image_url, alt_text, sort_order, is_primary)
SELECT u.id, s.image_url, s.name, 0, TRUE
FROM upserted u
JOIN seed_products s ON s.slug = u.slug
WHERE NOT EXISTS (
  SELECT 1 FROM public.product_images pi WHERE pi.product_id = u.id
);

-- 3. Retail Variants (250g, 500g, 1kg for powders; 5kg & 25kg for DDGS)
INSERT INTO public.product_variants (product_id, label, sku, pack_size, unit, b2c_price, currency, is_active, sort_order)
SELECT
  p.id,
  CASE WHEN p.slug IN ('corn-ddgs', 'rice-ddgs') THEN '5 kg Sample Bag' ELSE '250g Pouch' END,
  p.sku || '-V1',
  CASE WHEN p.slug IN ('corn-ddgs', 'rice-ddgs') THEN 5 ELSE 250 END,
  CASE WHEN p.slug IN ('corn-ddgs', 'rice-ddgs') THEN 'Kilogram'::public.unit_type ELSE 'Gram'::public.unit_type END,
  CASE p.slug
    WHEN 'dehydrated-garlic-powder-regular' THEN 149
    WHEN 'dehydrated-garlic-powder-grade-a-plus' THEN 189
    WHEN 'dehydrated-white-onion-powder' THEN 139
    WHEN 'dehydrated-red-onion-powder' THEN 135
    WHEN 'dehydrated-ginger-powder' THEN 199
    WHEN 'aamchur-kaccha-aam-powder' THEN 169
    WHEN 'sd-orange-powder' THEN 229
    WHEN 'amla-powder' THEN 149
    WHEN 'sd-mango-powder' THEN 239
    WHEN 'dehydrated-sweet-potato-powder' THEN 159
    WHEN 'dehydrated-potato-powder-regular' THEN 129
    WHEN 'dehydrated-potato-powder-grade-a-plus' THEN 169
    WHEN 'sd-tomato-powder' THEN 199
    WHEN 'moringa-powder' THEN 189
    WHEN 'raw-banana-powder-grade-a-plus' THEN 179
    WHEN 'corn-ddgs' THEN 290
    WHEN 'rice-ddgs' THEN 280
    ELSE 149
  END,
  'INR',
  TRUE,
  1
FROM public.products p
WHERE p.sku LIKE 'AVSHDH-%'
ON CONFLICT (sku) DO NOTHING;
