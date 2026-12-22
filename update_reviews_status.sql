-- 1. Add status column to public.reviews table with default value 'pending'
ALTER TABLE public.reviews ADD COLUMN IF NOT EXISTS status text DEFAULT 'pending' NOT NULL;

-- 2. Update existing reviews to 'published'
UPDATE public.reviews SET status = 'published' WHERE status = 'pending';

-- 3. Update insert policy to enforce status is 'pending' on insert
DROP POLICY IF EXISTS "Allow public insert to reviews" ON public.reviews;
CREATE POLICY "Allow public insert to reviews"
ON public.reviews
FOR INSERT
TO anon, authenticated
WITH CHECK (
    rating BETWEEN 1 AND 5
    AND nullif(trim(author_name), '') IS NOT NULL
    AND exists (SELECT 1 FROM public.products WHERE products.id = reviews.product_id)
    AND status = 'pending'
);

-- 4. Ensure read policy continues to allow public read access
-- (Client filtering will hide non-published reviews for other users, while allowing the submitter to view their own pending reviews)
DROP POLICY IF EXISTS "Allow public read access to reviews" ON public.reviews;
CREATE POLICY "Allow public read access to reviews" ON public.reviews FOR SELECT USING (true);
