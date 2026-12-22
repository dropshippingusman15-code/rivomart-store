-- Create customers table for session-based customer identification
CREATE TABLE IF NOT EXISTS customers (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  session_id VARCHAR(255) UNIQUE NOT NULL,
  name VARCHAR(255),
  phone VARCHAR(50),
  address TEXT,
  landmark VARCHAR(255),
  city VARCHAR(255),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create index on session_id for faster lookups
CREATE INDEX IF NOT EXISTS idx_customers_session_id ON customers(session_id);

-- Create index on phone for faster lookups
CREATE INDEX IF NOT EXISTS idx_customers_phone ON customers(phone);

-- Enable Row Level Security (RLS)
ALTER TABLE customers ENABLE ROW LEVEL SECURITY;

-- Create policy to allow anyone to insert customers
CREATE POLICY "Anyone can insert customers"
  ON customers
  FOR INSERT
  TO public
  WITH CHECK (true);

-- Create policy to allow authenticated users to view all customers
CREATE POLICY "Authenticated users can view customers"
  ON customers
  FOR SELECT
  TO authenticated
  USING (true);

-- Create policy to allow authenticated users to update customers
CREATE POLICY "Authenticated users can update customers"
  ON customers
  FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Create policy to allow authenticated users to delete customers
CREATE POLICY "Authenticated users can delete customers"
  ON customers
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
CREATE TRIGGER update_customers_updated_at
  BEFORE UPDATE ON customers
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Function to get or create customer by session ID
CREATE OR REPLACE FUNCTION get_or_create_customer(
  p_session_id VARCHAR(255),
  p_name VARCHAR(255),
  p_phone VARCHAR(50),
  p_address TEXT,
  p_landmark VARCHAR(255),
  p_city VARCHAR(255)
)
RETURNS UUID AS $$
DECLARE
  v_customer_id UUID;
BEGIN
  -- Try to find existing customer by session ID
  SELECT id INTO v_customer_id
  FROM customers
  WHERE session_id = p_session_id
  LIMIT 1;

  -- If customer exists, update their info
  IF v_customer_id IS NOT NULL THEN
    UPDATE customers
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
  INSERT INTO customers (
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
