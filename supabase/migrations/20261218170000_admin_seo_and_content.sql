-- ============================================================================
-- Admin SEO Management Table & RLS
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.seo_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  page_path TEXT NOT NULL UNIQUE,
  page_title TEXT,
  meta_description TEXT,
  keywords TEXT,
  canonical_url TEXT,
  og_image_url TEXT,
  robots_index BOOLEAN NOT NULL DEFAULT TRUE,
  robots_follow BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

DROP TRIGGER IF EXISTS trg_seo_settings_updated_at ON public.seo_settings;
CREATE TRIGGER trg_seo_settings_updated_at
  BEFORE UPDATE ON public.seo_settings
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.seo_settings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public reads seo settings" ON public.seo_settings;
CREATE POLICY "Public reads seo settings" ON public.seo_settings
  FOR SELECT USING (TRUE);

DROP POLICY IF EXISTS "Admins manage seo settings" ON public.seo_settings;
CREATE POLICY "Admins manage seo settings" ON public.seo_settings
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());
