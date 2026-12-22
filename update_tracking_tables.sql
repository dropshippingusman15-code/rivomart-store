-- Optional: If you already have duplicate session_ids in the table from previous testing, 
-- we need to clear them out before adding a UNIQUE constraint.
TRUNCATE TABLE public.page_views;

-- Add the new flow column
ALTER TABLE public.page_views ADD COLUMN IF NOT EXISTS flow JSONB DEFAULT '[]'::jsonb;

-- Add a UNIQUE constraint on session_id so we can use UPSERT
ALTER TABLE public.page_views ADD CONSTRAINT unique_session_id UNIQUE (session_id);
