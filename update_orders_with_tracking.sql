-- Add courier_company and tracking_id columns to existing orders table
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS courier_company VARCHAR(100);
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS tracking_id VARCHAR(255);

-- Update the submit_cod_order function if necessary to allow saving courier_company and tracking_id
-- Currently submit_cod_order is for public COD orders, which usually don't have tracking info at the time of creation.
-- The admin or webhook will likely update the table with tracking info later using a standard UPDATE query or Supabase admin interface.
