-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Create Sections table
create table if not exists public.sections (
    id uuid default uuid_generate_v4() primary key,
    name text not null,
    slug text not null unique,
    image_url text,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Create Products table
create table if not exists public.products (
    id uuid not null default extensions.uuid_generate_v4() primary key,
    section_id uuid null references public.sections(id) on delete cascade,
    title text not null,
    slug text not null,
    description text null,
    price numeric not null,
    compare_at_price numeric null,
    image_url text null,
    featured boolean null default false,
    created_at timestamp with time zone not null default timezone('utc'::text, now()),
    images jsonb null,
    vendor text null,
    product_type text null,
    constraint products_slug_key unique (slug)
) TABLESPACE pg_default;

-- Create Customers table
create table if not exists public.customers (
    id uuid default uuid_generate_v4() primary key,
    name text not null,
    phone text not null,
    address text,
    city text,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Create Orders table
create table if not exists public.orders (
    id uuid default uuid_generate_v4() primary key,
    customer_id uuid references public.customers(id) not null,
    product_id uuid references public.products(id) not null,
    status text default 'pending' not null,
    order_notes text,
    total_amount numeric not null,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Create Reviews table
create table if not exists public.reviews (
    id uuid default uuid_generate_v4() primary key,
    product_id uuid references public.products(id) not null,
    rating integer not null check (rating >= 1 and rating <= 5),
    comment text,
    author_name text not null,
    images jsonb null,
    status text default 'pending' not null,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.reviews add column if not exists images jsonb null;
alter table public.reviews add column if not exists status text default 'pending' not null;
create index if not exists idx_reviews_product_id on public.reviews using btree (product_id);

-- RLS (Row Level Security) - we will enable it and allow all for this demo store
alter table public.sections enable row level security;
alter table public.products enable row level security;
alter table public.customers enable row level security;
alter table public.orders enable row level security;
alter table public.reviews enable row level security;

-- Policies to allow public read access
drop policy if exists "Allow public read access to sections" on public.sections;
create policy "Allow public read access to sections" on public.sections for select using (true);

drop policy if exists "Allow public read access to products" on public.products;
create policy "Allow public read access to products" on public.products for select using (true);

drop policy if exists "Allow public read access to reviews" on public.reviews;
create policy "Allow public read access to reviews" on public.reviews for select using (true);

drop policy if exists "Allow public insert to reviews" on public.reviews;
create policy "Allow public insert to reviews"
on public.reviews
for insert
to anon, authenticated
with check (
    rating between 1 and 5
    and nullif(trim(author_name), '') is not null
    and exists (select 1 from public.products where products.id = reviews.product_id)
    and status = 'pending'
);

-- Public image buckets.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('review-images', 'review-images', true, 5242880, array['image/jpeg', 'image/png', 'image/webp', 'image/gif']::text[]),
  ('product-images', 'product-images', true, 10485760, array['image/jpeg', 'image/png', 'image/webp', 'image/gif']::text[])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Public upload review images" on storage.objects;
create policy "Public upload review images"
on storage.objects
for insert
to anon, authenticated
with check (
    bucket_id = 'review-images'
    and (storage.foldername(name))[1] = 'reviews'
    and lower(storage.extension(name)) in ('jpg', 'jpeg', 'png', 'webp', 'gif')
);

-- Direct public inserts are blocked; COD orders are submitted through submit_cod_order().
drop policy if exists "Allow public insert to customers" on public.customers;

drop policy if exists "Allow public insert to orders" on public.orders;

create index if not exists idx_products_section_id on public.products using btree (section_id);
create index if not exists idx_orders_customer_id on public.orders using btree (customer_id);
create index if not exists idx_orders_product_id on public.orders using btree (product_id);

-- Atomic public COD order submission.
-- This avoids exposing customer rows for SELECT just to retrieve the inserted customer id.
create or replace function public.submit_cod_order(
    p_product_id uuid,
    p_name text,
    p_phone text,
    p_address text,
    p_city text,
    p_order_notes text,
    p_total_amount numeric
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
    v_customer_id uuid;
    v_order_id uuid;
begin
    if nullif(trim(p_name), '') is null then
        raise exception 'Full name is required';
    end if;

    if nullif(trim(p_phone), '') is null then
        raise exception 'Phone number is required';
    end if;

    if p_total_amount is null or p_total_amount <= 0 then
        raise exception 'Order total is invalid';
    end if;

    if not exists (select 1 from public.products where id = p_product_id) then
        raise exception 'Product was not found';
    end if;

    insert into public.customers (name, phone, address, city)
    values (trim(p_name), trim(p_phone), nullif(trim(p_address), ''), nullif(trim(p_city), ''))
    returning id into v_customer_id;

    insert into public.orders (customer_id, product_id, order_notes, total_amount, status)
    values (v_customer_id, p_product_id, nullif(trim(coalesce(p_order_notes, '')), ''), p_total_amount, 'pending')
    returning id into v_order_id;

    return v_order_id;
end;
$$;

revoke all on function public.submit_cod_order(uuid, text, text, text, text, text, numeric) from public;
grant execute on function public.submit_cod_order(uuid, text, text, text, text, text, numeric) to anon, authenticated;
