-- ============================================================================
-- Quotation Chat Messages Table, Index, RLS & Grants
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.quotation_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  quotation_id UUID NOT NULL REFERENCES public.quotations(id) ON DELETE CASCADE,
  sender_role TEXT NOT NULL CHECK (sender_role IN ('buyer', 'admin')),
  sender_name TEXT NOT NULL,
  message TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_quotation_messages_quote
  ON public.quotation_messages (quotation_id, created_at ASC);

ALTER TABLE public.quotation_messages ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users and admins read quotation messages" ON public.quotation_messages;
CREATE POLICY "Users and admins read quotation messages" ON public.quotation_messages
  FOR SELECT USING (
    public.is_admin() OR EXISTS (
      SELECT 1 FROM public.quotations q
      WHERE q.id = quotation_id AND q.user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "Admins manage quotation messages" ON public.quotation_messages;
CREATE POLICY "Admins manage quotation messages" ON public.quotation_messages
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;
GRANT ALL ON public.quotation_messages TO service_role;
GRANT SELECT, INSERT ON public.quotation_messages TO authenticated;

NOTIFY pgrst, 'reload schema';
