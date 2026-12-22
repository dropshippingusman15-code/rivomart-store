-- Create visitor_sessions table
CREATE TABLE public.visitor_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id UUID UNIQUE NOT NULL,
    ip_address TEXT,
    city TEXT,
    country TEXT,
    user_agent TEXT,
    first_visit_at TIMESTAMPTZ DEFAULT NOW(),
    last_active_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS for visitor_sessions
ALTER TABLE public.visitor_sessions ENABLE ROW LEVEL SECURITY;

-- Allow insert/update from anon/authenticated (if accessed via client) or service role.
-- Assuming we use service_role in the API route, we don't strictly need public policies, 
-- but it's good practice to set them if accessed via anon key in the future.
-- Since the API route uses service role, RLS will be bypassed by the service role.

-- Create page_views table
CREATE TABLE public.page_views (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id UUID NOT NULL REFERENCES public.visitor_sessions(session_id) ON DELETE CASCADE,
    url TEXT NOT NULL,
    pathname TEXT NOT NULL,
    referrer TEXT,
    utm_source TEXT,
    utm_medium TEXT,
    utm_campaign TEXT,
    utm_term TEXT,
    utm_content TEXT,
    query_params JSONB,
    viewed_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS for page_views
ALTER TABLE public.page_views ENABLE ROW LEVEL SECURITY;

-- Create indexes for fast querying
CREATE INDEX idx_visitor_sessions_last_active ON public.visitor_sessions(last_active_at);
CREATE INDEX idx_page_views_session_id ON public.page_views(session_id);
CREATE INDEX idx_page_views_viewed_at ON public.page_views(viewed_at);

-- Grant access to authenticated and anon roles if using the Data API directly from client (optional but good practice)
GRANT ALL ON public.visitor_sessions TO anon, authenticated;
GRANT ALL ON public.page_views TO anon, authenticated;
