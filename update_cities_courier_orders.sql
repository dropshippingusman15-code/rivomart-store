-- SQL Migration to update orders and checkout_leads tables for courier and shipping charges selection

-- 1. Add shipping_amount to orders table
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS shipping_amount DECIMAL(10, 2) DEFAULT 0.00;

-- 2. Add courier_company and shipping_amount to checkout_leads table
ALTER TABLE public.checkout_leads ADD COLUMN IF NOT EXISTS courier_company VARCHAR(100) DEFAULT NULL;
ALTER TABLE public.checkout_leads ADD COLUMN IF NOT EXISTS shipping_amount DECIMAL(10, 2) DEFAULT 0.00;

-- 3. Update public.submit_cod_order function to accept courier_company and shipping_amount parameters
CREATE OR REPLACE FUNCTION public.submit_cod_order(
  p_product_id UUID,
  p_session_id VARCHAR(255),
  p_name VARCHAR(255),
  p_phone VARCHAR(50),
  p_address TEXT,
  p_landmark VARCHAR(255),
  p_city VARCHAR(255),
  p_total_amount DECIMAL(10, 2),
  p_courier_company VARCHAR(100) DEFAULT NULL,
  p_shipping_amount DECIMAL(10, 2) DEFAULT 0.00
)
RETURNS UUID
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_customer_id UUID;
  v_order_id UUID;
BEGIN
  -- Get or create customer by session ID
  SELECT get_or_create_customer(
    p_session_id,
    p_name,
    p_phone,
    p_address,
    p_landmark,
    p_city
  ) INTO v_customer_id;

  -- Create order linked to customer in the orders table
  INSERT INTO public.orders (
    customer_id,
    product_id,
    name,
    phone,
    address,
    landmark,
    city,
    total_amount,
    status,
    courier_company,
    shipping_amount
  )
  VALUES (
    v_customer_id,
    p_product_id,
    p_name,
    p_phone,
    p_address,
    p_landmark,
    p_city,
    p_total_amount,
    'pending',
    p_courier_company,
    p_shipping_amount
  )
  RETURNING id INTO v_order_id;

  RETURN v_order_id;
END;
$$ LANGUAGE plpgsql;

-- Grant execution permissions
REVOKE ALL ON FUNCTION public.submit_cod_order(uuid, varchar, varchar, varchar, text, varchar, varchar, decimal, varchar, decimal) FROM public;
GRANT EXECUTE ON FUNCTION public.submit_cod_order(uuid, varchar, varchar, varchar, text, varchar, varchar, decimal, varchar, decimal) TO anon, authenticated;
