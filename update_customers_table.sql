-- Add session_id column to existing customers table
ALTER TABLE public.customers ADD COLUMN IF NOT EXISTS session_id VARCHAR(255) UNIQUE;

-- Add landmark column to existing customers table
ALTER TABLE public.customers ADD COLUMN IF NOT EXISTS landmark VARCHAR(255);

-- Add updated_at column to existing customers table
ALTER TABLE public.customers ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP;

-- Create index on session_id for faster lookups
CREATE INDEX IF NOT EXISTS idx_customers_session_id ON public.customers(session_id);

-- Create index on phone for faster lookups
CREATE INDEX IF NOT EXISTS idx_customers_phone ON public.customers(phone);

-- Disable Row Level Security (RLS) for customers table to allow public access
ALTER TABLE public.customers DISABLE ROW LEVEL SECURITY;

-- Drop policies if they exist
DROP POLICY IF EXISTS "Anyone can insert customers" ON public.customers;
DROP POLICY IF EXISTS "Authenticated users can view customers" ON public.customers;
DROP POLICY IF EXISTS "Authenticated users can update customers" ON public.customers;
DROP POLICY IF EXISTS "Authenticated users can delete customers" ON public.customers;

-- Create policy to allow anyone to insert customers
CREATE POLICY "Anyone can insert customers"
  ON public.customers
  FOR INSERT
  TO public
  WITH CHECK (true);

-- Create policy to allow anyone to update customers (needed for get_or_create_customer function)
CREATE POLICY "Anyone can update customers"
  ON public.customers
  FOR UPDATE
  TO public
  USING (true)
  WITH CHECK (true);

-- Create policy to allow authenticated users to view all customers
CREATE POLICY "Authenticated users can view customers"
  ON public.customers
  FOR SELECT
  TO authenticated
  USING (true);

-- Create policy to allow authenticated users to delete customers
CREATE POLICY "Authenticated users can delete customers"
  ON public.customers
  FOR DELETE
  TO authenticated
  USING (true);

-- Function to automatically update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = CURRENT_TIMESTAMP;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to automatically update updated_at
DROP TRIGGER IF EXISTS update_customers_updated_at ON public.customers;
CREATE TRIGGER update_customers_updated_at
  BEFORE UPDATE ON public.customers
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Function to get or create customer by session ID
CREATE OR REPLACE FUNCTION get_or_create_customer(
  p_session_id VARCHAR(255),
  p_name TEXT,
  p_phone TEXT,
  p_address TEXT,
  p_landmark VARCHAR(255),
  p_city TEXT
)
RETURNS UUID
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_customer_id UUID;
BEGIN
  -- Try to find existing customer by session ID
  SELECT id INTO v_customer_id
  FROM public.customers
  WHERE session_id = p_session_id
  LIMIT 1;

  -- If customer exists, update their info
  IF v_customer_id IS NOT NULL THEN
    UPDATE public.customers
    SET
      name = COALESCE(p_name, name),
      phone = COALESCE(p_phone, phone),
      address = COALESCE(p_address, address),
      landmark = COALESCE(p_landmark, landmark),
      city = COALESCE(p_city, city),
      updated_at = CURRENT_TIMESTAMP
    WHERE id = v_customer_id;

    RETURN v_customer_id;
  END IF;

  -- Create new customer
  INSERT INTO public.customers (
    session_id,
    name,
    phone,
    address,
    landmark,
    city
  )
  VALUES (
    p_session_id,
    p_name,
    p_phone,
    p_address,
    p_landmark,
    p_city
  )
  RETURNING id INTO v_customer_id;

  RETURN v_customer_id;
END;
$$ LANGUAGE plpgsql;

-- Update cod_orders table to reference customers table
-- Drop existing table if it exists to recreate with correct structure
DROP TABLE IF EXISTS cod_orders CASCADE;

CREATE TABLE cod_orders (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  customer_id UUID NOT NULL,
  product_id UUID NOT NULL,
  name VARCHAR(255) NOT NULL,
  phone VARCHAR(50) NOT NULL,
  address TEXT NOT NULL,
  landmark VARCHAR(255),
  city VARCHAR(255) NOT NULL,
  total_amount DECIMAL(10, 2) NOT NULL,
  status VARCHAR(50) DEFAULT 'pending',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (customer_id) REFERENCES public.customers(id) ON DELETE CASCADE
);

-- Create index on product_id for faster lookups
CREATE INDEX IF NOT EXISTS idx_cod_orders_product_id ON cod_orders(product_id);

-- Create index on phone for faster lookups
CREATE INDEX IF NOT EXISTS idx_cod_orders_phone ON cod_orders(phone);

-- Create index on status for filtering
CREATE INDEX IF NOT EXISTS idx_cod_orders_status ON cod_orders(status);

-- Create index on created_at for sorting by date
CREATE INDEX IF NOT EXISTS idx_cod_orders_created_at ON cod_orders(created_at DESC);

-- Create index on customer_id for faster lookups
CREATE INDEX IF NOT EXISTS idx_cod_orders_customer_id ON cod_orders(customer_id);

-- Enable Row Level Security (RLS)
ALTER TABLE cod_orders ENABLE ROW LEVEL SECURITY;

-- Drop policies if they exist
DROP POLICY IF EXISTS "Anyone can insert COD orders" ON cod_orders;
DROP POLICY IF EXISTS "Authenticated users can view COD orders" ON cod_orders;
DROP POLICY IF EXISTS "Authenticated users can update COD orders" ON cod_orders;
DROP POLICY IF EXISTS "Authenticated users can delete COD orders" ON cod_orders;

-- Create policy to allow anyone to insert COD orders
CREATE POLICY "Anyone can insert COD orders"
  ON cod_orders
  FOR INSERT
  TO public
  WITH CHECK (true);

-- Create policy to allow authenticated users to view all orders
CREATE POLICY "Authenticated users can view COD orders"
  ON cod_orders
  FOR SELECT
  TO authenticated
  USING (true);

-- Create policy to allow authenticated users to update orders
CREATE POLICY "Authenticated users can update COD orders"
  ON cod_orders
  FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Create policy to allow authenticated users to delete orders
CREATE POLICY "Authenticated users can delete COD orders"
  ON cod_orders
  FOR DELETE
  TO authenticated
  USING (true);

-- Trigger to automatically update updated_at
CREATE TRIGGER update_cod_orders_updated_at
  BEFORE UPDATE ON cod_orders
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Create function to submit COD order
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
RETURNS UUID AS $$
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

  -- Create order linked to customer
  INSERT INTO cod_orders (
    customer_id,
    product_id,
    name,
    phone,
    address,
    landmark,
    city,
    total_amount
  )
  VALUES (
    v_customer_id,
    p_product_id,
    p_name,
    p_phone,
    p_address,
    p_landmark,
    p_city,
    p_total_amount
  )
  RETURNING id INTO v_order_id;

  RETURN v_order_id;
END;
$$ LANGUAGE plpgsql;
