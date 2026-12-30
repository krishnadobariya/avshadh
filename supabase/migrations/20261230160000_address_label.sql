-- ============================================================================
-- Add label/name column to customer_addresses (e.g. Home, Office, Warehouse)
-- ============================================================================

ALTER TABLE public.customer_addresses
  ADD COLUMN IF NOT EXISTS label TEXT NOT NULL DEFAULT 'Home';

NOTIFY pgrst, 'reload schema';
