-- 1. Create a function to generate a random alphanumeric string
CREATE OR REPLACE FUNCTION generate_short_id(length INTEGER DEFAULT 6)
RETURNS TEXT AS $$
DECLARE
  chars TEXT := 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  result TEXT := '';
  i INTEGER;
BEGIN
  FOR i IN 1..length LOOP
    result := result || substr(chars, floor(random() * length(chars) + 1)::integer, 1);
  END LOOP;
  RETURN result;
END;
$$ LANGUAGE plpgsql;

-- 2. Add short_id column to orders table
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS short_id VARCHAR(8) UNIQUE;

-- 3. Create the trigger function to automatically set short_id on new orders
CREATE OR REPLACE FUNCTION set_order_short_id()
RETURNS TRIGGER AS $$
DECLARE
  new_id TEXT;
  is_unique BOOLEAN := FALSE;
BEGIN
  -- Only generate if it's not provided
  IF NEW.short_id IS NULL THEN
    WHILE NOT is_unique LOOP
      new_id := generate_short_id(6);
      IF NOT EXISTS (SELECT 1 FROM public.orders WHERE short_id = new_id) THEN
        is_unique := TRUE;
      END IF;
    END LOOP;
    NEW.short_id := new_id;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 4. Attach the trigger to the orders table
DROP TRIGGER IF EXISTS trigger_set_order_short_id ON public.orders;
CREATE TRIGGER trigger_set_order_short_id
  BEFORE INSERT ON public.orders
  FOR EACH ROW
  EXECUTE FUNCTION set_order_short_id();

-- 5. (Optional) Backfill existing orders with a short_id if they don't have one
DO $$
DECLARE
  order_rec RECORD;
  new_id TEXT;
  is_unique BOOLEAN;
BEGIN
  FOR order_rec IN SELECT id FROM public.orders WHERE short_id IS NULL LOOP
    is_unique := FALSE;
    WHILE NOT is_unique LOOP
      new_id := generate_short_id(6);
      IF NOT EXISTS (SELECT 1 FROM public.orders WHERE short_id = new_id) THEN
        is_unique := TRUE;
      END IF;
    END LOOP;
    
    UPDATE public.orders SET short_id = new_id WHERE id = order_rec.id;
  END LOOP;
END;
$$;
