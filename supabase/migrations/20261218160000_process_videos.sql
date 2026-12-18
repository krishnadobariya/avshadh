-- ============================================================================
-- Process Videos & Categories Enhancements
-- Adds source_type ('upload', 'youtube', 'vimeo') and is_illustrative flag,
-- creates 'process-media' storage bucket, and seeds process categories.
-- ============================================================================

ALTER TABLE public.process_videos
  ADD COLUMN IF NOT EXISTS source_type TEXT NOT NULL DEFAULT 'upload'
    CHECK (source_type IN ('upload', 'youtube', 'vimeo')),
  ADD COLUMN IF NOT EXISTS is_illustrative BOOLEAN NOT NULL DEFAULT FALSE;

INSERT INTO public.process_categories (name, slug, description, sort_order, is_active)
VALUES
  ('DDGS Sourcing & Supply Process', 'ddgs-sourcing-and-supply', 'Sourcing, quality grading, and bulk supply coordination for Distillers Dried Grains with Solubles.', 1, TRUE),
  ('Vegetable Powder Production Process', 'vegetable-powder-production', 'End-to-end overview of vegetable dehydration and milling stages.', 2, TRUE),
  ('Raw Material Selection', 'raw-material-selection', 'Procurement and screening of raw agricultural produce and grain co-products.', 3, TRUE),
  ('Cleaning & Preparation', 'cleaning-and-preparation', 'Washing, peeling, trimming, and slicing prior to dehydration.', 4, TRUE),
  ('Dehydration', 'dehydration', 'Controlled moisture removal while preserving natural color and aroma.', 5, TRUE),
  ('Grinding', 'grinding', 'Precision milling into fine, uniform powder grades.', 6, TRUE),
  ('Sieving', 'sieving', 'Mesh-size grading and foreign-matter screening.', 7, TRUE),
  ('Quality Inspection', 'quality-inspection', 'Moisture, particle-size, and batch-level quality checks.', 8, TRUE),
  ('Packaging', 'packaging', 'Food-grade inner liners, multi-wall kraft bags, and retail pouches.', 9, TRUE),
  ('Storage & Dispatch', 'storage-and-dispatch', 'Dry warehousing, palletization, and domestic/export dispatch.', 10, TRUE)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO storage.buckets (id, name, public)
VALUES ('process-media', 'process-media', TRUE)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Public read process media" ON storage.objects;
CREATE POLICY "Public read process media" ON storage.objects
  FOR SELECT USING (bucket_id = 'process-media');

DROP POLICY IF EXISTS "Admins manage process media" ON storage.objects;
CREATE POLICY "Admins manage process media" ON storage.objects
  FOR ALL USING (bucket_id = 'process-media' AND public.is_admin())
  WITH CHECK (bucket_id = 'process-media' AND public.is_admin());
