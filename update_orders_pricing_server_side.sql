-- SQL Migration: Server-Side Pricing, Quantity and Shipping Calculations for Secure Purchases

-- 1. Add quantity column to orders and checkout_leads tables
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS quantity INTEGER DEFAULT 1;
ALTER TABLE public.checkout_leads ADD COLUMN IF NOT EXISTS quantity INTEGER DEFAULT 1;

-- 2. Drop the old submit_cod_order stored procedure to avoid overload conflicts
DROP FUNCTION IF EXISTS public.submit_cod_order(uuid, varchar, varchar, varchar, text, varchar, varchar, decimal, varchar, decimal);
DROP FUNCTION IF EXISTS public.submit_cod_order(uuid, varchar, varchar, varchar, text, varchar, varchar, decimal);

-- 3. Create the new, highly secure server-side calculating submit_cod_order stored procedure
CREATE OR REPLACE FUNCTION public.submit_cod_order(
  p_product_id UUID,
  p_session_id VARCHAR(255),
  p_name VARCHAR(255),
  p_phone VARCHAR(50),
  p_address TEXT,
  p_landmark VARCHAR(255),
  p_city VARCHAR(255),
  p_quantity INTEGER DEFAULT 1,
  p_courier_company VARCHAR(100) DEFAULT NULL
)
RETURNS UUID
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_customer_id UUID;
  v_order_id UUID;
  v_product_price DECIMAL(10, 2);
  v_shipping_amount DECIMAL(10, 2);
  v_total_amount DECIMAL(10, 2);
BEGIN
  -- Get the actual product price from the secure server-side products table
  SELECT price INTO v_product_price
  FROM public.products
  WHERE id = p_product_id;

  IF v_product_price IS NULL THEN
    RAISE EXCEPTION 'Product was not found or is inactive';
  END IF;

  -- Determine shipping cost strictly on the server-side based on the courier selection
  IF p_courier_company IS NOT NULL AND LOWER(p_courier_company) = 'leopard' THEN
    v_shipping_amount := 100.00;
  ELSE
    v_shipping_amount := 0.00;
  END IF;

  -- Securely calculate the total order amount on the server-side
  v_total_amount := (v_product_price * COALESCE(p_quantity, 1)) + v_shipping_amount;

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
    quantity,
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
    COALESCE(p_quantity, 1),
    v_total_amount,
    'pending',
    p_courier_company,
    v_shipping_amount
  )
  RETURNING id INTO v_order_id;

  RETURN v_order_id;
END;
$$ LANGUAGE plpgsql;

-- 4. Grant execution permissions to public clients
REVOKE ALL ON FUNCTION public.submit_cod_order(uuid, varchar, varchar, varchar, text, varchar, varchar, integer, varchar) FROM public;
GRANT EXECUTE ON FUNCTION public.submit_cod_order(uuid, varchar, varchar, varchar, text, varchar, varchar, integer, varchar) TO anon, authenticated;
