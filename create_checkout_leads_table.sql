-- Create checkout_leads table for tracking cart abandonment, drafts and validation errors
create table if not exists public.checkout_leads (
    id uuid default extensions.uuid_generate_v4() primary key,
    session_id text not null,
    product_id uuid references public.products(id) on delete cascade not null,
    name text null,
    phone text null,
    address text null,
    landmark text null,
    city text null,
    validation_errors jsonb null,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null,
    updated_at timestamp with time zone default timezone('utc'::text, now()) not null,
    constraint checkout_leads_session_product_key unique (session_id, product_id)
);

-- Enable RLS
alter table public.checkout_leads enable row level security;

-- Policies to allow public read, insert, update and delete access for anonymous & authenticated clients
drop policy if exists "Allow public select checkout leads" on public.checkout_leads;
create policy "Allow public select checkout leads" on public.checkout_leads 
    for select to anon, authenticated using (true);

drop policy if exists "Allow public insert checkout leads" on public.checkout_leads;
create policy "Allow public insert checkout leads" on public.checkout_leads 
    for insert to anon, authenticated with check (true);

drop policy if exists "Allow public update checkout leads" on public.checkout_leads;
create policy "Allow public update checkout leads" on public.checkout_leads 
    for update to anon, authenticated using (true) with check (true);

drop policy if exists "Allow public delete checkout leads" on public.checkout_leads;
create policy "Allow public delete checkout leads" on public.checkout_leads 
    for delete to anon, authenticated using (true);
