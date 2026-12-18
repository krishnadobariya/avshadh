-- ============================================================================
-- Product Management Enhancements
-- Adds applications & packaging_details, seeds initial categories,
-- and configures Supabase Storage buckets for product images & spec PDFs.
-- ============================================================================

ALTER TABLE public.products
  ADD COLUMN IF NOT EXISTS applications TEXT,
  ADD COLUMN IF NOT EXISTS packaging_details TEXT;

-- Seed initial categories (idempotent)
INSERT INTO public.categories (name, slug, description, sort_order, is_active)
VALUES
  ('DDGS', 'ddgs', 'Distillers Dried Grains with Solubles for animal feed and nutrition.', 1, TRUE),
  ('Vegetable Powders', 'vegetable-powders', 'Dehydrated onion, tomato, garlic, beetroot, carrot, and spinach powders.', 2, TRUE),
  ('Fruit Powders', 'fruit-powders', 'Spray-dried and dehydrated natural fruit powders.', 3, TRUE),
  ('Spice Powders', 'spice-powders', 'Dehydrated ginger and culinary spice powders.', 4, TRUE),
  ('Other Ingredients', 'other-ingredients', 'Custom agricultural and food-grade bulk ingredients.', 5, TRUE)
ON CONFLICT (slug) DO NOTHING;

-- Storage buckets for product images and specification PDFs
INSERT INTO storage.buckets (id, name, public)
VALUES
  ('product-images', 'product-images', TRUE),
  ('product-documents', 'product-documents', TRUE)
ON CONFLICT (id) DO NOTHING;

-- Storage RLS policies
DROP POLICY IF EXISTS "Public read product images" ON storage.objects;
CREATE POLICY "Public read product images" ON storage.objects
  FOR SELECT USING (bucket_id IN ('product-images', 'product-documents'));

DROP POLICY IF EXISTS "Admins upload product files" ON storage.objects;
CREATE POLICY "Admins upload product files" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id IN ('product-images', 'product-documents')
    AND public.is_admin()
  );

DROP POLICY IF EXISTS "Admins update product files" ON storage.objects;
CREATE POLICY "Admins update product files" ON storage.objects
  FOR UPDATE USING (
    bucket_id IN ('product-images', 'product-documents')
    AND public.is_admin()
  );

DROP POLICY IF EXISTS "Admins delete product files" ON storage.objects;
CREATE POLICY "Admins delete product files" ON storage.objects
  FOR DELETE USING (
    bucket_id IN ('product-images', 'product-documents')
    AND public.is_admin()
  );
