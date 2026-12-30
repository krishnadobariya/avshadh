-- ============================================================================
-- Order Support Tickets Table, Indexes, Triggers & RLS
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.order_support_tickets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  order_number TEXT NOT NULL,
  user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  customer_name TEXT NOT NULL,
  customer_email TEXT NOT NULL,
  subject TEXT NOT NULL,
  message TEXT NOT NULL,
  admin_reply TEXT,
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'in_progress', 'resolved')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_order_support_order ON public.order_support_tickets(order_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_order_support_status ON public.order_support_tickets(status, created_at DESC);

DROP TRIGGER IF EXISTS trg_order_support_updated_at ON public.order_support_tickets;
CREATE TRIGGER trg_order_support_updated_at
  BEFORE UPDATE ON public.order_support_tickets
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.order_support_tickets ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users read own support tickets" ON public.order_support_tickets;
CREATE POLICY "Users read own support tickets" ON public.order_support_tickets
  FOR SELECT USING (auth.uid() = user_id OR public.is_admin());

DROP POLICY IF EXISTS "Admins manage support tickets" ON public.order_support_tickets;
CREATE POLICY "Admins manage support tickets" ON public.order_support_tickets
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;
GRANT ALL ON public.order_support_tickets TO service_role;
GRANT SELECT, INSERT ON public.order_support_tickets TO authenticated;

NOTIFY pgrst, 'reload schema';
