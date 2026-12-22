-- RivoMart database schema (Supabase / Postgres)
-- Run once in the Supabase SQL editor for the rivomart project.

create extension if not exists pgcrypto;

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  category text not null default 'General',
  price integer not null check (price >= 0),
  delivery text not null default 'Cash on Delivery',
  badge text,
  description text,
  emoji text default '🛍️',
  image_url text,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_code text unique not null,
  product_slug text not null,
  product_name text not null,
  quantity integer not null check (quantity > 0),
  total integer not null check (total >= 0),
  customer_name text not null,
  phone text not null,
  city text not null,
  address text not null,
  status text not null default 'new',
  created_at timestamptz not null default now()
);

alter table public.products enable row level security;
alter table public.orders enable row level security;

-- Customers can read active products only.
drop policy if exists "public read active products" on public.products;
create policy "public read active products"
  on public.products for select
  to anon, authenticated
  using (active = true);

-- Customers can place an order, but cannot read orders back.
drop policy if exists "public insert orders" on public.orders;
create policy "public insert orders"
  on public.orders for insert
  to anon, authenticated
  with check (true);

-- Seed the first real product.
insert into public.products (slug, name, category, price, delivery, badge, description, emoji)
values (
  'holydeer-7-5-nhap-toothpaste-mint-100g',
  'Holydeer 7.5% nHAP Toothpaste — Mint 100g',
  'Personal Care',
  1299,
  'Free Delivery',
  'Fluoride Free',
  'Nano-hydroxyapatite recovery toothpaste, mint flavour, 100g. Cash on Delivery, free home delivery across Pakistan.',
  '🦷'
)
on conflict (slug) do update set
  name = excluded.name,
  category = excluded.category,
  price = excluded.price,
  delivery = excluded.delivery,
  badge = excluded.badge,
  description = excluded.description,
  emoji = excluded.emoji,
  active = true;
