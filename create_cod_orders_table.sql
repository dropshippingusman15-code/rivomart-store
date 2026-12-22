-- Create table for COD orders
CREATE TABLE IF NOT EXISTS cod_orders (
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
  FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE
);

-- Create index on product_id for faster lookups
CREATE INDEX IF NOT EXISTS idx_cod_orders_product_id ON cod_orders(product_id);

-- Create index on phone for faster lookups
CREATE INDEX IF NOT EXISTS idx_cod_orders_phone ON cod_orders(phone);

-- Create index on status for filtering
CREATE INDEX IF NOT EXISTS idx_cod_orders_status ON cod_orders(status);

-- Create index on created_at for sorting by date
CREATE INDEX IF NOT EXISTS idx_cod_orders_created_at ON cod_orders(created_at DESC);

-- Enable Row Level Security (RLS)
ALTER TABLE cod_orders ENABLE ROW LEVEL SECURITY;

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

-- Function to automatically update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = CURRENT_TIMESTAMP;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to automatically update updated_at
CREATE TRIGGER update_cod_orders_updated_at
  BEFORE UPDATE ON cod_orders
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Create index on customer_id for faster lookups
CREATE INDEX IF NOT EXISTS idx_cod_orders_customer_id ON cod_orders(customer_id);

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
