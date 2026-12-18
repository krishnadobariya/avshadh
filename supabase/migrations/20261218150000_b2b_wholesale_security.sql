-- ============================================================================
-- B2B Wholesale System Security & Schema Enhancements
-- Restricts wholesale pricing_tiers to b2b_buyer and admin roles only.
-- Adds packaging_requirement, destination_location, and buyer_notes.
-- ============================================================================

ALTER TABLE public.enquiries
  ADD COLUMN IF NOT EXISTS packaging_requirement TEXT,
  ADD COLUMN IF NOT EXISTS destination_location TEXT;

ALTER TABLE public.quotations
  ADD COLUMN IF NOT EXISTS buyer_notes TEXT,
  ADD COLUMN IF NOT EXISTS converted_order_id UUID REFERENCES public.orders(id) ON DELETE SET NULL;

-- Helper for B2B authorized users
CREATE OR REPLACE FUNCTION public.is_b2b_or_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid()
      AND role IN ('b2b_buyer', 'admin')
      AND is_active = TRUE
  );
$$;

-- Restrict pricing_tiers so unauthorized retail visitors cannot read wholesale pricing
DROP POLICY IF EXISTS "Public reads active pricing tiers of published products" ON public.pricing_tiers;
CREATE POLICY "Authorized B2B buyers and admins read pricing tiers" ON public.pricing_tiers
  FOR SELECT USING (
    public.is_admin() OR (
      is_active = TRUE
      AND public.is_b2b_or_admin()
      AND EXISTS (
        SELECT 1 FROM public.products p WHERE p.id = product_id AND p.is_published = TRUE
      )
    )
  );

-- Allow buyers to update their own quotations (accept / reject / negotiate notes)
DROP POLICY IF EXISTS "Buyers can respond to own quotations" ON public.quotations;
CREATE POLICY "Buyers can respond to own quotations" ON public.quotations
  FOR UPDATE USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);
