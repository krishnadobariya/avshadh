-- ============================================================================
-- Shipping & Inventory Enhancements
-- Adds purchase/dispatch movement types, delivery confirmation fields,
-- and atomic row-locked inventory deduction to prevent overselling.
-- ============================================================================

ALTER TABLE public.inventory_movements
  DROP CONSTRAINT IF EXISTS inventory_movements_movement_type_check;

ALTER TABLE public.inventory_movements
  ADD CONSTRAINT inventory_movements_movement_type_check
  CHECK (movement_type IN ('in', 'out', 'purchase', 'adjustment', 'reservation', 'release', 'dispatch'));

ALTER TABLE public.shipments
  ADD COLUMN IF NOT EXISTS shipping_method TEXT DEFAULT 'domestic_standard',
  ADD COLUMN IF NOT EXISTS is_international BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS delivery_confirmed_by_customer BOOLEAN NOT NULL DEFAULT FALSE;

-- Atomic inventory reservation/deduction with row-level locking to prevent overselling
CREATE OR REPLACE FUNCTION public.deduct_inventory_atomic(
  p_product_id UUID,
  p_variant_id UUID,
  p_qty NUMERIC,
  p_order_id UUID,
  p_order_number TEXT
)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_inv RECORD;
  v_avail NUMERIC;
BEGIN
  IF p_variant_id IS NOT NULL THEN
    SELECT * INTO v_inv
    FROM public.inventory
    WHERE product_id = p_product_id AND variant_id = p_variant_id
    FOR UPDATE;
  ELSE
    SELECT * INTO v_inv
    FROM public.inventory
    WHERE product_id = p_product_id AND variant_id IS NULL
    FOR UPDATE;
  END IF;

  -- If inventory is not tracked for this SKU, allow checkout
  IF NOT FOUND THEN
    RETURN TRUE;
  END IF;

  v_avail := COALESCE(v_inv.quantity_available, 0) - COALESCE(v_inv.quantity_reserved, 0);
  IF v_avail < p_qty THEN
    RAISE EXCEPTION 'Insufficient stock available (remaining: %)', GREATEST(0, v_avail);
  END IF;

  UPDATE public.inventory
  SET quantity_available = quantity_available - p_qty
  WHERE id = v_inv.id;

  INSERT INTO public.inventory_movements (
    inventory_id,
    movement_type,
    quantity_change,
    unit,
    reference_type,
    reference_id,
    note
  )
  VALUES (
    v_inv.id,
    'dispatch',
    -p_qty,
    v_inv.unit,
    'order',
    p_order_id,
    COALESCE('Order ' || p_order_number, 'Order dispatch')
  );

  RETURN TRUE;
END;
$$;
