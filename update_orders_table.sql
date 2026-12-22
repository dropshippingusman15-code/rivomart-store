-- Add address fields to existing orders table
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS name VARCHAR(255);
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS phone VARCHAR(50);
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS address TEXT;
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS landmark VARCHAR(255);
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS city VARCHAR(255);

-- Add updated_at column to orders table
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP;

-- Create index on status for filtering
CREATE INDEX IF NOT EXISTS idx_orders_status ON public.orders(status);

-- Disable Row Level Security (RLS) for orders table to allow public access
ALTER TABLE public.orders DISABLE ROW LEVEL SECURITY;

-- Drop policies if they exist
DROP POLICY IF EXISTS "Anyone can insert orders" ON public.orders;
DROP POLICY IF EXISTS "Authenticated users can view orders" ON public.orders;
DROP POLICY IF EXISTS "Authenticated users can update orders" ON public.orders;
DROP POLICY IF EXISTS "Authenticated users can delete orders" ON public.orders;

-- Create policy to allow anyone to insert orders
CREATE POLICY "Anyone can insert orders"
  ON public.orders
  FOR INSERT
  TO public
  WITH CHECK (true);

-- Create policy to allow authenticated users to view all orders
CREATE POLICY "Authenticated users can view orders"
  ON public.orders
  FOR SELECT
  TO authenticated
  USING (true);

-- Create policy to allow authenticated users to update orders
CREATE POLICY "Authenticated users can update orders"
  ON public.orders
  FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Create policy to allow authenticated users to delete orders
CREATE POLICY "Authenticated users can delete orders"
  ON public.orders
  FOR DELETE
  TO authenticated
  USING (true);

-- Trigger to automatically update updated_at
DROP TRIGGER IF EXISTS update_orders_updated_at ON public.orders;
CREATE TRIGGER update_orders_updated_at
  BEFORE UPDATE ON public.orders
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Update the submit_cod_order function to use the orders table instead of cod_orders
CREATE OR REPLACE FUNCTION submit_cod_order(
  p_product_id UUID,
  p_session_id VARCHAR(255),
  p_name VARCHAR(255),
  p_phone VARCHAR(50),
  p_address TEXT,
  p_landmark VARCHAR(255),
  p_city VARCHAR(255),
  p_total_amount DECIMAL(10, 2)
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
    status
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
    'pending'
  )
  RETURNING id INTO v_order_id;

  RETURN v_order_id;
END;
$$ LANGUAGE plpgsql;
