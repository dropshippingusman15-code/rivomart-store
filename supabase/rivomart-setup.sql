-- ============================================================================
-- RivoMart — consolidated Supabase setup
-- Project: rivomart (ref bltpjcrrlafpkfeaimkb)
-- Run ONCE in the Supabase SQL Editor for the NEW rivomart project.
--
-- WARNING: this drops the earlier simple public.products / public.orders
-- tables (1 seed product, presumably 0 orders) because their columns conflict
-- with the RivoMart Next.js code. Do not run this on a project with
-- real orders you want to keep.
--
-- Security model:
--   * RLS is enabled on every table (the old migrations that DISABLED RLS
--     are deliberately NOT copied).
--   * Public (anon) can read products/sections/reviews, insert a pending
--     review, and insert a contact submission. Nothing else.
--   * orders/customers/checkout_leads/visitor_sessions/page_views have NO
--     public policies: server API routes use SUPABASE_SERVICE_ROLE_KEY
--     (set in Vercel env only), which bypasses RLS.
--   * COD orders are created only through submit_cod_order(), which
--     calculates price/shipping/total on the server.
-- ============================================================================

create extension if not exists pgcrypto;

-- Drop the earlier simple store tables that conflict with this code.
drop table if exists public.orders cascade;
drop table if exists public.products cascade;

-- ----------------------------------------------------------------------------
-- Tables
-- ----------------------------------------------------------------------------

create table if not exists public.sections (
    id uuid primary key default gen_random_uuid(),
    name text not null,
    slug text not null unique,
    image_url text,
    created_at timestamptz not null default now()
);

create table public.products (
    id uuid primary key default gen_random_uuid(),
    section_id uuid references public.sections(id) on delete set null,
    title text not null,
    slug text not null unique,
    description text,
    price numeric not null,
    compare_at_price numeric,
    image_url text,
    images jsonb,
    featured boolean default false,
    vendor text,
    product_type text,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

create table if not exists public.customers (
    id uuid primary key default gen_random_uuid(),
    session_id varchar(255) unique,
    name varchar(255),
    phone varchar(50),
    address text,
    landmark varchar(255),
    city varchar(255),
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

create table public.orders (
    id uuid primary key default gen_random_uuid(),
    short_id varchar(8) unique,
    customer_id uuid references public.customers(id) on delete set null,
    product_id uuid references public.products(id) on delete set null,
    name varchar(255),
    phone varchar(50),
    address text,
    landmark varchar(255),
    city varchar(255),
    quantity integer not null default 1,
    total_amount numeric not null,
    shipping_amount numeric not null default 0,
    status text not null default 'pending',
    courier_company varchar(100),
    tracking_id varchar(255),
    tracking_history jsonb not null default '[]'::jsonb,
    campaign_id text,
    order_notes text,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

create table if not exists public.reviews (
    id uuid primary key default gen_random_uuid(),
    product_id uuid not null references public.products(id) on delete cascade,
    rating integer not null check (rating >= 1 and rating <= 5),
    comment text,
    author_name text not null,
    images jsonb,
    status text not null default 'pending',
    created_at timestamptz not null default now()
);

create table if not exists public.checkout_leads (
    id uuid primary key default gen_random_uuid(),
    session_id text not null,
    product_id uuid not null references public.products(id) on delete cascade,
    name text,
    phone text,
    address text,
    landmark text,
    city text,
    courier_company varchar(100),
    shipping_amount numeric not null default 0,
    quantity integer not null default 1,
    validation_errors jsonb,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now(),
    constraint checkout_leads_session_product_key unique (session_id, product_id)
);

create table if not exists public.contact_submissions (
    id uuid primary key default gen_random_uuid(),
    name varchar(255),
    email varchar(255) not null,
    phone varchar(50),
    message text,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

create table if not exists public.visitor_sessions (
    id uuid primary key default gen_random_uuid(),
    session_id uuid unique not null,
    ip_address text,
    city text,
    country text,
    user_agent text,
    first_visit_at timestamptz not null default now(),
    last_active_at timestamptz not null default now()
);

create table if not exists public.page_views (
    id uuid primary key default gen_random_uuid(),
    session_id uuid not null unique references public.visitor_sessions(session_id) on delete cascade,
    url text not null,
    pathname text not null,
    referrer text,
    utm_source text,
    utm_medium text,
    utm_campaign text,
    utm_term text,
    utm_content text,
    query_params jsonb,
    flow jsonb not null default '[]'::jsonb,
    viewed_at timestamptz not null default now()
);

-- Indexes
create index if not exists idx_products_section_id on public.products(section_id);
create index if not exists idx_products_featured on public.products(featured);
create index if not exists idx_customers_session_id on public.customers(session_id);
create index if not exists idx_customers_phone on public.customers(phone);
create index if not exists idx_orders_customer_id on public.orders(customer_id);
create index if not exists idx_orders_product_id on public.orders(product_id);
create index if not exists idx_orders_status on public.orders(status);
create index if not exists idx_orders_created_at on public.orders(created_at desc);
create index if not exists idx_reviews_product_id on public.reviews(product_id);
create index if not exists idx_contact_submissions_email on public.contact_submissions(email);
create index if not exists idx_contact_submissions_created_at on public.contact_submissions(created_at desc);
create index if not exists idx_visitor_sessions_last_active on public.visitor_sessions(last_active_at);
create index if not exists idx_page_views_session_id on public.page_views(session_id);
create index if not exists idx_page_views_viewed_at on public.page_views(viewed_at);

-- ----------------------------------------------------------------------------
-- Helper functions and triggers
-- ----------------------------------------------------------------------------

create or replace function public.update_updated_at_column()
returns trigger
language plpgsql
as $$
begin
    new.updated_at = now();
    return new;
end;
$$;

drop trigger if exists update_products_updated_at on public.products;
create trigger update_products_updated_at before update on public.products
    for each row execute function public.update_updated_at_column();
drop trigger if exists update_customers_updated_at on public.customers;
create trigger update_customers_updated_at before update on public.customers
    for each row execute function public.update_updated_at_column();
drop trigger if exists update_orders_updated_at on public.orders;
create trigger update_orders_updated_at before update on public.orders
    for each row execute function public.update_updated_at_column();
drop trigger if exists update_checkout_leads_updated_at on public.checkout_leads;
create trigger update_checkout_leads_updated_at before update on public.checkout_leads
    for each row execute function public.update_updated_at_column();
drop trigger if exists update_contact_submissions_updated_at on public.contact_submissions;
create trigger update_contact_submissions_updated_at before update on public.contact_submissions
    for each row execute function public.update_updated_at_column();

-- Short order IDs (e.g. AB12CD) used for tracking / my-orders.
create or replace function public.generate_short_id(length integer default 6)
returns text
language plpgsql
as $$
declare
    chars text := 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    result text := '';
    i integer;
begin
    for i in 1..length loop
        result := result || substr(chars, floor(random() * length(chars) + 1)::integer, 1);
    end loop;
    return result;
end;
$$;

create or replace function public.set_order_short_id()
returns trigger
language plpgsql
as $$
declare
    new_id text;
    is_unique boolean := false;
begin
    if new.short_id is null then
        while not is_unique loop
            new_id := public.generate_short_id(6);
            if not exists (select 1 from public.orders where short_id = new_id) then
                is_unique := true;
            end if;
        end loop;
        new.short_id := new_id;
    end if;
    return new;
end;
$$;

drop trigger if exists trigger_set_order_short_id on public.orders;
create trigger trigger_set_order_short_id
    before insert on public.orders
    for each row execute function public.set_order_short_id();

-- Get or create a customer by browser session ID. Called only from
-- submit_cod_order() (security definer), so it is not granted to anon.
create or replace function public.get_or_create_customer(
    p_session_id varchar(255),
    p_name text,
    p_phone text,
    p_address text,
    p_landmark varchar(255),
    p_city text
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
    v_customer_id uuid;
begin
    select id into v_customer_id
    from public.customers
    where session_id = p_session_id
    limit 1;

    if v_customer_id is not null then
        update public.customers
        set name = coalesce(p_name, name),
            phone = coalesce(p_phone, phone),
            address = coalesce(p_address, address),
            landmark = coalesce(p_landmark, landmark),
            city = coalesce(p_city, city),
            updated_at = now()
        where id = v_customer_id;
        return v_customer_id;
    end if;

    insert into public.customers (session_id, name, phone, address, landmark, city)
    values (p_session_id, p_name, p_phone, p_address, p_landmark, p_city)
    returning id into v_customer_id;

    return v_customer_id;
end;
$$;

revoke all on function public.get_or_create_customer(varchar, text, text, text, varchar, text) from public, anon, authenticated;

-- Atomic COD order submission with server-side pricing.
-- Exact signature called by src/app/api/cod/submit/route.ts.
drop function if exists public.submit_cod_order(uuid, text, text, text, text, text, numeric);
drop function if exists public.submit_cod_order(uuid, varchar, varchar, varchar, text, varchar, varchar, decimal);
drop function if exists public.submit_cod_order(uuid, varchar, varchar, varchar, text, varchar, varchar, decimal, varchar, decimal);

create or replace function public.submit_cod_order(
    p_product_id uuid,
    p_session_id varchar(255),
    p_name varchar(255),
    p_phone varchar(50),
    p_address text,
    p_landmark varchar(255),
    p_city varchar(255),
    p_quantity integer default 1,
    p_courier_company varchar(100) default null
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
    v_customer_id uuid;
    v_order_id uuid;
    v_product_price numeric;
    v_shipping_amount numeric;
    v_total_amount numeric;
    v_quantity integer := greatest(coalesce(p_quantity, 1), 1);
begin
    if nullif(trim(p_name), '') is null then
        raise exception 'Full name is required';
    end if;
    if nullif(trim(p_phone), '') is null then
        raise exception 'Phone number is required';
    end if;

    select price into v_product_price
    from public.products
    where id = p_product_id;

    if v_product_price is null then
        raise exception 'Product was not found';
    end if;

    if p_courier_company is not null and lower(p_courier_company) = 'leopard' then
        v_shipping_amount := 100.00;
    else
        v_shipping_amount := 0.00;
    end if;

    v_total_amount := (v_product_price * v_quantity) + v_shipping_amount;

    select public.get_or_create_customer(
        p_session_id, p_name, p_phone, p_address, p_landmark, p_city
    ) into v_customer_id;

    insert into public.orders (
        customer_id, product_id, name, phone, address, landmark, city,
        quantity, total_amount, shipping_amount, status, courier_company
    )
    values (
        v_customer_id, p_product_id, p_name, p_phone, p_address,
        nullif(trim(coalesce(p_landmark, '')), ''), p_city,
        v_quantity, v_total_amount, v_shipping_amount, 'pending', p_courier_company
    )
    returning id into v_order_id;

    return v_order_id;
end;
$$;

revoke all on function public.submit_cod_order(uuid, varchar, varchar, varchar, text, varchar, varchar, integer, varchar) from public;
grant execute on function public.submit_cod_order(uuid, varchar, varchar, varchar, text, varchar, varchar, integer, varchar) to anon, authenticated;

-- ----------------------------------------------------------------------------
-- Row Level Security
-- ----------------------------------------------------------------------------

alter table public.sections enable row level security;
alter table public.products enable row level security;
alter table public.customers enable row level security;
alter table public.orders enable row level security;
alter table public.reviews enable row level security;
alter table public.checkout_leads enable row level security;
alter table public.contact_submissions enable row level security;
alter table public.visitor_sessions enable row level security;
alter table public.page_views enable row level security;

-- Public read: catalogue only.
drop policy if exists "Allow public read access to sections" on public.sections;
create policy "Allow public read access to sections"
    on public.sections for select to anon, authenticated using (true);

drop policy if exists "Allow public read access to products" on public.products;
create policy "Allow public read access to products"
    on public.products for select to anon, authenticated using (true);

drop policy if exists "Allow public read access to reviews" on public.reviews;
create policy "Allow public read access to reviews"
    on public.reviews for select to anon, authenticated using (true);

-- Public insert: pending reviews only (client filters to published + own).
drop policy if exists "Allow public insert to reviews" on public.reviews;
create policy "Allow public insert to reviews"
    on public.reviews for insert to anon, authenticated
    with check (
        rating between 1 and 5
        and nullif(trim(author_name), '') is not null
        and exists (select 1 from public.products where products.id = reviews.product_id)
        and status = 'pending'
    );

-- Public insert: contact form only, no read-back.
drop policy if exists "Anyone can insert contact submissions" on public.contact_submissions;
create policy "Anyone can insert contact submissions"
    on public.contact_submissions for insert to anon, authenticated
    with check (true);

-- No public policies on customers/orders/checkout_leads/visitor_sessions/
-- page_views. Server routes must use SUPABASE_SERVICE_ROLE_KEY.

-- Data API grants (RLS above still decides which rows are visible).
grant select on public.sections, public.products, public.reviews to anon, authenticated;
grant insert on public.reviews, public.contact_submissions to anon, authenticated;
grant all on public.sections, public.products, public.customers, public.orders,
    public.reviews, public.checkout_leads, public.contact_submissions,
    public.visitor_sessions, public.page_views to service_role;

-- ----------------------------------------------------------------------------
-- Storage buckets (from supabase/schema.sql)
-- ----------------------------------------------------------------------------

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

-- ----------------------------------------------------------------------------
-- Seed products (insert_products.sql, unchanged prices/products)
-- ----------------------------------------------------------------------------

INSERT INTO public.products (title, slug, description, price, compare_at_price, image_url, featured) VALUES
('HolyDeer 7.5% NHAP Nano Hydroxyapatite Recovery Toothpaste Fluoride Free Mint 100g', 'holydeer-7-5-nhap-nano-hydroxyapatite-recovery-toothpaste-fluoride-free-mint-100g', 'Advanced nano-hydroxyapatite toothpaste for enamel repair and protection. Fluoride-free formula with mint flavor for fresh breath.', 2500, 3500, 'https://cdn.shopify.com/s/files/1/0834/8011/7488/files/2026_04_15_40bf20e6f4174494128ba96197adbd3b_766bafa7-a496-4c66-a493-98d4da998e17.jpg?v=1779169207', true),

('Orange Enzyme Exfoliating Gel Deep Cleansing Dead Skin Remover for Smooth Glowing Skin 60g', 'orange-enzyme-exfoliating-gel-deep-cleansing-dead-skin-remover-for-smooth-glowing-skin-60g', 'Natural enzyme-based exfoliating gel that gently removes dead skin cells for smoother, glowing skin. Orange extract for brightening effect.', 1800, 2500, 'https://cdn.shopify.com/s/files/1/0834/8011/7488/files/OrangeExfoliationGel1.jpg?v=1778939898', true),

('Baby Protection Hat and Adjustable Safety Helmet', 'baby-protection-hat-and-adjustable-safety-helmet', 'Protective safety helmet for babies learning to walk. Adjustable design with soft padding for comfort and safety.', 1500, 2200, 'https://cdn.shopify.com/s/files/1/0834/8011/7488/files/1_1280x_8e9fb81c-4ff2-4745-84b4-59f1b2d33617.jpg?v=1778780158', false),

('FEG Plus Hair Growth Spray', 'feg-plus-hair-growth-spray', 'Advanced hair growth spray formula to promote thicker, healthier hair. Easy to apply with visible results.', 1200, 1800, 'https://cdn.shopify.com/s/files/1/0834/8011/7488/files/cover2s_1.jpg?v=1778776880', true),

('8.5 Inch Colorful LCD Writing Tablet for Kids', '8-5-inch-colorful-lcd-writing-tablet-for-kids', 'Colorful LCD writing tablet for kids - perfect for drawing and learning. Eye-friendly screen with erase button.', 800, 1200, 'https://cdn.shopify.com/s/files/1/0834/8011/7488/files/ChatGPTImageMay14_2026_10_54_35AM.png?v=1778738362', true),

('Digital Display Portable Mini Fan 5-in-1 Multipurpose USB-C Rechargeable Handheld Fan', 'digital-display-portable-mini-fan-5-in-1-multipurpose-usb-c-rechargeable-handheld-fan', '5-in-1 portable mini fan with digital display. USB-C rechargeable, multiple speed settings, and versatile design.', 1000, 1500, 'https://cdn.shopify.com/s/files/1/0834/8011/7488/files/2026_05_06_a65cab015a5f9741e93e95e76d106546.jpg?v=1778401642', false),

('Facial Beauty Pack Jade Face Roller Gua Sha', 'facial-beauty-pack-jade-face-roller-gua-sha', 'Premium jade face roller and gua sha set for facial massage and skincare. Helps reduce puffiness and improve circulation.', 900, 1400, 'https://cdn.shopify.com/s/files/1/0834/8011/7488/files/main-image-2.jpg?v=1777736148', true),

('Beauty Face Sculpting Sleep Mask', 'beauty-face-sculpting-sleep-mask', 'Overnight face sculpting sleep mask for facial contouring. Comfortable design with skin-tightening properties.', 1100, 1600, 'https://cdn.shopify.com/s/files/1/0834/8011/7488/files/SnapInsta.to_496805577_17848860675462232_9120600452317347411_n.jpg?v=1777721469', false),

('Door Window Sealing Strip Roll 5 Meter Buy 1 Get 1 Free', 'door-window-sealing-strip-roll-5-meter-buy-1-get-1-free', 'High-quality door and window sealing strip. 5 meter roll with buy 1 get 1 free offer. Weatherproof and durable.', 500, 800, 'https://cdn.shopify.com/s/files/1/0834/8011/7488/files/2026_04_23_dff3f99be64b5d3a3cc95ba3db4cc12b-Picsart-AiImageEnhancer.jpg?v=1778217855', true)
on conflict (slug) do nothing;

-- Product image galleries (update_products_images.sql)

-- Update products with images from products.json
-- Match by slug since it's unique and consistent

UPDATE public.products 
SET images = '["https://cdn.shopify.com/s/files/1/0834/8011/7488/files/2026_04_15_40bf20e6f4174494128ba96197adbd3b_766bafa7-a496-4c66-a493-98d4da998e17.jpg?v=1779169207","https://cdn.shopify.com/s/files/1/0834/8011/7488/files/2026_04_15_0cf49b3aa3f26ac46204bfebad4495c2_c3e305ef-dcf6-40ad-8f5f-356b7d305cd1.jpg?v=1779169207","https://cdn.shopify.com/s/files/1/0834/8011/7488/files/2026_04_15_96f05c5c079b1ef5490c86f0ae8a2909_0d59883c-4872-43d2-936d-95b8556413a1.jpg?v=1779169207","https://cdn.shopify.com/s/files/1/0834/8011/7488/files/2026_04_15_f69e8ba82cec5e9b78784d9b254743eb_7a3fec42-2d32-404b-a8a5-2c981bbe7f74.jpg?v=1779169207","https://cdn.shopify.com/s/files/1/0834/8011/7488/files/2026_04_15_2cd23854aff5e669e014e8713000a4e9_bcd8e1b7-a7e2-478b-9093-7372d52683de.jpg?v=1779169207"]'::jsonb
WHERE slug = 'holydeer-7-5-nhap-nano-hydroxyapatite-recovery-toothpaste-fluoride-free-mint-100g';

UPDATE public.products 
SET images = '["https://cdn.shopify.com/s/files/1/0834/8011/7488/files/OrangeExfoliationGel1.jpg?v=1778939898","https://cdn.shopify.com/s/files/1/0834/8011/7488/files/OrangeExfoliationGel5.jpg?v=1778939898","https://cdn.shopify.com/s/files/1/0834/8011/7488/files/OrangeExfoliationGel2.jpg?v=1778939897","https://cdn.shopify.com/s/files/1/0834/8011/7488/files/712PbsqiKQL._AC_SL1500.jpg?v=1778939897","https://cdn.shopify.com/s/files/1/0834/8011/7488/files/Orange_Exfoliation_Gel_usage_2.jpg?v=1778939898","https://cdn.shopify.com/s/files/1/0834/8011/7488/files/Orange_Exfoliation_Gel_What_is_inside.jpg?v=1778939897","https://cdn.shopify.com/s/files/1/0834/8011/7488/files/OrangeExfoliationGel3.jpg?v=1778939898","https://cdn.shopify.com/s/files/1/0834/8011/7488/files/Orange_Exfoliation_Gel_GIF.gif?v=1778939898","https://cdn.shopify.com/s/files/1/0834/8011/7488/files/Orange_Exfoliation_Gel_Cover_1.png?v=1778939897","https://cdn.shopify.com/s/files/1/0834/8011/7488/files/OrangeExfoliationGel4.jpg?v=1778939897","https://cdn.shopify.com/s/files/1/0834/8011/7488/files/Orange_Exfoliation_Gel_Usage_1.png?v=1778939898"]'::jsonb
WHERE slug = 'orange-enzyme-exfoliating-gel-deep-cleansing-dead-skin-remover-for-smooth-glowing-skin-60g';

UPDATE public.products 
SET images = '["https://cdn.shopify.com/s/files/1/0834/8011/7488/files/1_1280x_8e9fb81c-4ff2-4745-84b4-59f1b2d33617.jpg?v=1778780158","https://cdn.shopify.com/s/files/1/0834/8011/7488/files/2_200x_e5199309-7e7d-455f-b682-eeb396c0e1c3.jpg?v=1778780158","https://cdn.shopify.com/s/files/1/0834/8011/7488/files/1_200x_436e17cf-715e-43f9-9530-7df87083672d.jpg?v=1778780158","https://cdn.shopify.com/s/files/1/0834/8011/7488/files/3_200x_de6f18c6-1332-44ca-8ffe-7ae14c50bcc7.jpg?v=1778780158","https://cdn.shopify.com/s/files/1/0834/8011/7488/files/4_200x_ac335252-e133-47c2-ac67-29fb1232e4e8.jpg?v=1778780158","https://cdn.shopify.com/s/files/1/0834/8011/7488/files/S2ba3ca9085dd43f680e664976ce2f9370.jpg?v=1778780158","https://cdn.shopify.com/s/files/1/0834/8011/7488/files/S93e3f12947b242a19a863fd2856c0208b.jpg?v=1778780158","https://cdn.shopify.com/s/files/1/0834/8011/7488/files/Sbb15fe328f3e4ecbb121604cdc328e6dx.jpg?v=1778780158","https://cdn.shopify.com/s/files/1/0834/8011/7488/files/Se1e5de24e02d46f8a11cde03c64514e10.jpg?v=1778780158","https://cdn.shopify.com/s/files/1/0834/8011/7488/files/S9bf1f77fc2f443d5925f09b078b800ddm.jpg?v=1778780158","https://cdn.shopify.com/s/files/1/0834/8011/7488/files/S71022b97ae7a4fbcba67a1b1f64d09f0C.jpg?v=1778780158","https://cdn.shopify.com/s/files/1/0834/8011/7488/files/S182b9bbaef304137adc293ce66a648d8G.jpg?v=1778780158"]'::jsonb
WHERE slug = 'baby-protection-hat-and-adjustable-safety-helmet';

UPDATE public.products 
SET images = '["https://cdn.shopify.com/s/files/1/0834/8011/7488/files/cover2s_1.jpg?v=1778776880","https://cdn.shopify.com/s/files/1/0834/8011/7488/files/71lWy7FQ2bL._AC_SL1500.jpg?v=1778776880","https://cdn.shopify.com/s/files/1/0834/8011/7488/files/nh-feedback-16-1_1.jpg?v=1778776880","https://cdn.shopify.com/s/files/1/0834/8011/7488/files/fda-16-1_1.jpg?v=1778776880","https://cdn.shopify.com/s/files/1/0834/8011/7488/files/485253058_17853075792409921_28378594701862982_n.jpg?v=1778776880","https://cdn.shopify.com/s/files/1/0834/8011/7488/files/dp4.jpg?v=1778776880","https://cdn.shopify.com/s/files/1/0834/8011/7488/files/dp5.jpg?v=1778776880","https://cdn.shopify.com/s/files/1/0834/8011/7488/files/dp3.jpg?v=1778776880","https://cdn.shopify.com/s/files/1/0834/8011/7488/files/packof2_1.png?v=1778776880","https://cdn.shopify.com/s/files/1/0834/8011/7488/files/packof3_1.png?v=1778776880"]'::jsonb
WHERE slug = 'feg-plus-hair-growth-spray';

UPDATE public.products 
SET images = '["https://cdn.shopify.com/s/files/1/0834/8011/7488/files/ChatGPTImageMay14_2026_10_54_35AM.png?v=1778738362","https://cdn.shopify.com/s/files/1/0834/8011/7488/files/ChatGPTImageMay14_2026_10_58_21AM.png?v=1778738362","https://cdn.shopify.com/s/files/1/0834/8011/7488/files/ChatGPTImageMay14_2026_10_56_58AM.png?v=1778738362","https://cdn.shopify.com/s/files/1/0834/8011/7488/files/ChatGPTImageMay14_2026_10_55_04AM.png?v=1778738362","https://cdn.shopify.com/s/files/1/0834/8011/7488/files/2024_05_10-1.webp?v=1778738534","https://cdn.shopify.com/s/files/1/0834/8011/7488/files/tablet2.webp?v=1778738535","https://cdn.shopify.com/s/files/1/0834/8011/7488/files/ChatGPT_Image_May_14_2026_11_01_38_AM.png?v=1778738536"]'::jsonb
WHERE slug = '8-5-inch-colorful-lcd-writing-tablet-for-kids';

UPDATE public.products 
SET images = '["https://cdn.shopify.com/s/files/1/0834/8011/7488/files/2026_05_06_a65cab015a5f9741e93e95e76d106546.jpg?v=1778401642","https://cdn.shopify.com/s/files/1/0834/8011/7488/files/2026_05_06_1bc7a261c2c14c29252277355ba3a16a.jpg?v=1778401642","https://cdn.shopify.com/s/files/1/0834/8011/7488/files/2026_05_06_de0a9120b48e8a140d119cfe9a6908fa.jpg?v=1778401642","https://cdn.shopify.com/s/files/1/0834/8011/7488/files/2026_05_06_8402ee2223699980b2d71afe71b0461d.jpg?v=1778401642","https://cdn.shopify.com/s/files/1/0834/8011/7488/files/2026_05_06_1523278dcac1e92051a531b94e10ecfc.jpg?v=1778401642"]'::jsonb
WHERE slug = 'digital-display-portable-mini-fan-5-in-1-multipurpose-usb-c-rechargeable-handheld-fan';

UPDATE public.products 
SET images = '["https://cdn.shopify.com/s/files/1/0834/8011/7488/files/main-image-2.jpg?v=1777736148","https://cdn.shopify.com/s/files/1/0834/8011/7488/files/2025_12_19_88865b33a7938833a77d1cedd0480dd7.jpg?v=1777736149","https://cdn.shopify.com/s/files/1/0834/8011/7488/files/FacialBeauty-PackOfJadeFaceRoller_GuaSha.jpg?v=1777736148","https://cdn.shopify.com/s/files/1/0834/8011/7488/files/71Jtrr6m3FL._SL1500.jpg?v=1777736149","https://cdn.shopify.com/s/files/1/0834/8011/7488/files/1000117844.jpg?v=1777736148","https://cdn.shopify.com/s/files/1/0834/8011/7488/files/main-image-4.jpg?v=1777736148","https://cdn.shopify.com/s/files/1/0834/8011/7488/files/WhatsApp_Image_2025-02-02_at_01.37.26_8da39973.jpg?v=1777736148","https://cdn.shopify.com/s/files/1/0834/8011/7488/files/3.jpg?v=1777736149","https://cdn.shopify.com/s/files/1/0834/8011/7488/files/Gua_Sha_and_Jade_Roller.jpg?v=1777736149","https://cdn.shopify.com/s/files/1/0834/8011/7488/files/Made_From_Original_Jade_Stone.jpg?v=1777736493","https://cdn.shopify.com/s/files/1/0834/8011/7488/files/main-image-3.jpg?v=1777736148","https://cdn.shopify.com/s/files/1/0834/8011/7488/files/WhatsApp_Image_2025-02-02_at_01.37.23_00f5f2f8.jpg?v=1777736149","https://cdn.shopify.com/s/files/1/0834/8011/7488/files/WhatsApp_Image_2025-02-02_at_01.37.29_93ec1807.jpg?v=1777736149","https://cdn.shopify.com/s/files/1/0834/8011/7488/files/2_98a1268f-ddc2-4cc3-b078-c6ec8ff34fbc.jpg?v=1777736149"]'::jsonb
WHERE slug = 'facial-beauty-pack-jade-face-roller-gua-sha';

UPDATE public.products 
SET images = '["https://cdn.shopify.com/s/files/1/0834/8011/7488/files/SnapInsta.to_496805577_17848860675462232_9120600452317347411_n.jpg?v=1777721469","https://cdn.shopify.com/s/files/1/0834/8011/7488/files/SnapInsta.to_496773473_17848860690462232_1270839959490212104_n.jpg?v=1777721469","https://cdn.shopify.com/s/files/1/0834/8011/7488/files/SnapInsta.to_496318293_17848860666462232_7579734739281560158_n_1.jpg?v=1777721469","https://cdn.shopify.com/s/files/1/0834/8011/7488/files/SnapInsta.to_497074785_17848860705462232_2418889053331364715_n.jpg?v=1777721469","https://cdn.shopify.com/s/files/1/0834/8011/7488/files/SnapInsta.to_496558748_17848860693462232_7613515979715024642_n.jpg?v=1777721469","https://cdn.shopify.com/s/files/1/0834/8011/7488/files/SnapInsta.to_476428074_629695829650536_21868308292144327_n.jpg?v=1777721469","https://cdn.shopify.com/s/files/1/0834/8011/7488/files/SnapInsta.to_496773473_17848860690462232_1270839959490212104_n_1.jpg?v=1777721469","https://cdn.shopify.com/s/files/1/0834/8011/7488/files/download-2023-12-22T013922.449_1800x1800_1.jpg?v=1777721469","https://cdn.shopify.com/s/files/1/0834/8011/7488/files/SnapInsta.to_497027076_17848860702462232_5351344919584950508_n.jpg?v=1777721469","https://cdn.shopify.com/s/files/1/0834/8011/7488/files/download-2023-12-22T013918.443_1800x1800_b8e855c2-2f5b-4187-abc8-c091144a6623.jpg?v=1777721469","https://cdn.shopify.com/s/files/1/0834/8011/7488/files/SnapInsta.to_496318293_17848860666462232_7579734739281560158_n.jpg?v=1777721469"]'::jsonb
WHERE slug = 'beauty-face-sculpting-sleep-mask';

UPDATE public.products 
SET images = '["https://cdn.shopify.com/s/files/1/0834/8011/7488/files/2026_04_23_dff3f99be64b5d3a3cc95ba3db4cc12b-Picsart-AiImageEnhancer.jpg?v=1778217855","https://cdn.shopify.com/s/files/1/0834/8011/7488/files/2026_04_23_9e0aafe508a6f2f8200922c1e6f3acb1-Picsart-AiImageEnhancer.jpg?v=1778217864","https://cdn.shopify.com/s/files/1/0834/8011/7488/files/2026_04_23_584a9fbe4e420c1222f04dfce0d4a3f8-Picsart-AiImageEnhancer.jpg?v=1778217874","https://cdn.shopify.com/s/files/1/0834/8011/7488/files/2026_04_23_876e014d59d05a2839c1048f14c82dda.png?v=1778217883","https://cdn.shopify.com/s/files/1/0834/8011/7488/files/2026_04_22_b6b48b07627747fa2eddf4da71aafc78-Picsart-AiImageEnhancer.jpg?v=1778217893"]'::jsonb
WHERE slug = 'door-window-sealing-strip-roll-5-meter-buy-1-get-1-free';

-- Orange gel long description (update_orange_description.sql)

-- Update Orange Enzyme Exfoliating Gel description with HTML
UPDATE public.products 
SET description = '<div style="font-family: Arial, sans-serif; max-width: 850px; margin: auto; color:#333; line-height:1.8;">

  <!-- Hero Section -->
  <div style="background:linear-gradient(135deg,#ff8c00,#ffb347); padding:35px; border-radius:20px; text-align:center; color:white; margin-bottom:25px;">
    <h1 style="margin:0; font-size:34px;">🍊 Instantly Reveal Smooth & Glowing Skin</h1>
    <p style="font-size:18px; margin-top:10px;">
      Tired of dull, rough, or tired-looking skin?
    </p>
  </div>

  <!-- Intro -->
  <div style="background:#fff7ef; padding:25px; border-radius:18px; margin-bottom:25px; box-shadow:0 5px 15px rgba(0,0,0,0.08);">
    <p style="font-size:17px;">
      Orange Enzyme Exfoliating Gel gently lifts away dead skin, dirt, and impurities to reveal
      <strong>fresh, radiant, baby-soft skin</strong> in just minutes ✨
    </p>

    <p style="font-size:17px;">
      Its lightweight peeling formula deeply exfoliates without harsh scrubbing, making it perfect for your weekly skincare routine.
    </p>

    <img src="https://cdn.shopify.com/s/files/1/0834/8011/7488/files/OrangeExfoliationGel1.jpg?v=1778939898"
      style="width:100%; border-radius:15px; margin-top:15px;"
      alt="Orange Exfoliation Gel in Action">
  </div>

  <!-- Benefits -->
  <div style="background:white; padding:25px; border-radius:18px; margin-bottom:25px; box-shadow:0 5px 15px rgba(0,0,0,0.08);">
    <h2 style="color:#ff7a00; margin-top:0;">✨ Benefits</h2>

    <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px;">

      <div style="background:#fff4e6; padding:12px; border-radius:10px;">✔ Removes dead skin cells</div>
      <div style="background:#fff4e6; padding:12px; border-radius:10px;">✔ Brightens dull skin</div>
      <div style="background:#fff4e6; padding:12px; border-radius:10px;">✔ Deep cleans pores</div>
      <div style="background:#fff4e6; padding:12px; border-radius:10px;">✔ Improves skin texture</div>
      <div style="background:#fff4e6; padding:12px; border-radius:10px;">✔ Helps makeup apply smoothly</div>
      <div style="background:#fff4e6; padding:12px; border-radius:10px;">✔ Leaves skin soft & refreshed</div>
      <div style="background:#fff4e6; padding:12px; border-radius:10px;">✔ Gentle exfoliation formula</div>
      <div style="background:#fff4e6; padding:12px; border-radius:10px;">✔ Suitable for regular skincare use</div>

    </div>

    <img src="https://cdn.shopify.com/s/files/1/0834/8011/7488/files/OrangeExfoliationGel5.jpg?v=1778939898"
      style="width:100%; border-radius:15px; margin-top:20px;"
      alt="Orange Exfoliation Gel">
  </div>

  <!-- Why Love It -->
  <div style="background:#fff7ef; padding:25px; border-radius:18px; margin-bottom:25px; box-shadow:0 5px 15px rgba(0,0,0,0.08);">

    <h2 style="color:#ff7a00; margin-top:0;">🍊 Why Customers Love It</h2>

    <p>
      This exfoliating gel creates a satisfying peeling effect that helps lift away dirt and buildup from the skin surface, giving your face a
      <strong>cleaner, smoother, and healthier glow instantly.</strong>
    </p>

    <h3 style="margin-top:20px;">Perfect For:</h3>

    <div style="display:flex; flex-wrap:wrap; gap:10px;">
      <span style="background:#ffedd5; padding:10px 16px; border-radius:25px;">Dry Skin</span>
      <span style="background:#ffedd5; padding:10px 16px; border-radius:25px;">Rough Texture</span>
      <span style="background:#ffedd5; padding:10px 16px; border-radius:25px;">Dull Skin</span>
      <span style="background:#ffedd5; padding:10px 16px; border-radius:25px;">Makeup Prep</span>
      <span style="background:#ffedd5; padding:10px 16px; border-radius:25px;">Self-Care Routine</span>
    </div>

    <img src="https://cdn.shopify.com/s/files/1/0834/8011/7488/files/Orange_Exfoliation_Gel_Cover_1.png?v=1778939897"
      style="width:100%; border-radius:15px; margin-top:20px;"
      alt="Orange Exfoliation Gel Cover">
  </div>

  <!-- How To Use -->
  <div style="background:white; padding:25px; border-radius:18px; margin-bottom:25px; box-shadow:0 5px 15px rgba(0,0,0,0.08);">

    <h2 style="color:#ff7a00; margin-top:0;">🧴 How To Use</h2>

    <div style="display:flex; flex-direction:column; gap:12px;">

      <div style="background:#fff4e6; padding:14px; border-radius:12px;">1️⃣ Wash and dry your face completely</div>
      <div style="background:#fff4e6; padding:14px; border-radius:12px;">2️⃣ Apply a small amount of gel to dry skin</div>
      <div style="background:#fff4e6; padding:14px; border-radius:12px;">3️⃣ Gently massage in circular motions for 1–2 minutes</div>
      <div style="background:#fff4e6; padding:14px; border-radius:12px;">4️⃣ Rinse with water</div>
      <div style="background:#fff4e6; padding:14px; border-radius:12px;">5️⃣ Follow with moisturizer</div>

    </div>

    <img src="https://cdn.shopify.com/s/files/1/0834/8011/7488/files/Orange_Exfoliation_Gel_Usage_1.png?v=1778939898"
      style="width:100%; border-radius:15px; margin-top:20px;"
      alt="How to Use Orange Exfoliation Gel">
  </div>

  <!-- Product Details -->
  <div style="background:linear-gradient(135deg,#fff1dc,#ffe3bf); padding:25px; border-radius:18px; box-shadow:0 5px 15px rgba(0,0,0,0.08);">

    <h2 style="color:#ff7a00; margin-top:0;">📦 Product Details</h2>

    <table style="width:100%; border-collapse:collapse;">
      <tr>
        <td style="padding:12px; border-bottom:1px solid #ffd5a3;"><strong>Product Type</strong></td>
        <td style="padding:12px; border-bottom:1px solid #ffd5a3;">Facial Exfoliating Gel</td>
      </tr>
      <tr>
        <td style="padding:12px; border-bottom:1px solid #ffd5a3;"><strong>Main Ingredient</strong></td>
        <td style="padding:12px; border-bottom:1px solid #ffd5a3;">Orange Enzyme Extract</td>
      </tr>
      <tr>
        <td style="padding:12px; border-bottom:1px solid #ffd5a3;"><strong>Net Weight</strong></td>
        <td style="padding:12px; border-bottom:1px solid #ffd5a3;">60g</td>
      </tr>
      <tr>
        <td style="padding:12px; border-bottom:1px solid #ffd5a3;"><strong>Skin Type</strong></td>
        <td style="padding:12px; border-bottom:1px solid #ffd5a3;">Suitable for most skin types</td>
      </tr>
      <tr>
        <td style="padding:12px;"><strong>Texture</strong></td>
        <td style="padding:12px;">Gentle peeling gel</td>
      </tr>
    </table>

    <img src="https://cdn.shopify.com/s/files/1/0834/8011/7488/files/OrangeExfoliationGel3.jpg?v=1778939898"
      style="width:100%; border-radius:15px; margin-top:20px;"
      alt="Orange Exfoliation Gel Usage">

  </div>

</div>'
WHERE slug = 'orange-enzyme-exfoliating-gel-deep-cleansing-dead-skin-remover-for-smooth-glowing-skin-60g';

-- Seed reviews (insert_reviews.sql, store name adapted to RivoMart)

WITH product_id AS (
  SELECT id
  FROM public.products
  WHERE slug = 'orange-enzyme-exfoliating-gel-deep-cleansing-dead-skin-remover-for-smooth-glowing-skin-60g'
  LIMIT 1
),
cleanup AS (
  DELETE FROM public.reviews
  WHERE product_id = (SELECT id FROM product_id)
    AND author_name IN (
      'shaneel',
      'areeb',
      'daniyal',
      'yasha',
      'misaal',
      'zoya',
      'atifaslam',
      'shahbazali',
      'aneeza',
      'gani',
      'inhal'
    )
  RETURNING id
)
INSERT INTO public.reviews (product_id, rating, comment, author_name, images, created_at)
SELECT
  id,
  5,
  $$Excellent product and brilliant packing 5 star for product 100% recommended Good job keep it up thanks RivoMart thanks seller ❤️$$,
  'shaneel',
  '["https://judgeme.imgix.net/quick-mart/1778947056__0__X7bFDQDn__be16d084e1bb001ac64bcff968d_f09e213d3c5d499d9cff5299890d6c8c__original.jpg?auto=format&w=1024"]'::jsonb,
  '2025-11-06 19:00:00+00'::timestamptz
FROM product_id
UNION ALL
SELECT
  id,
  5,
  $$boht zabardast haan ya products ma ny 1 sath 6 order kiyyy thy or thy b reasonable price ma boht pyari smell haa iski baqi thanks RivoMart also celler ❤️🥳$$,
  'areeb',
  '["https://judgeme.imgix.net/quick-mart/1778947055__0__iHJC3Ha0__be16d084e1bb001ac64bcff968d_ea947af2bcbe4db5865c4852bf536a34__original.jpg?auto=format&w=1024"]'::jsonb,
  '2025-11-06 19:00:00+00'::timestamptz
FROM product_id
UNION ALL
SELECT
  id,
  5,
  $$I m satisfied this product.same thing delivered that's my order.timly delivered.thanks seller.thanks RivoMart.$$,
  'daniyal',
  '["https://judgeme.imgix.net/quick-mart/1778947055__0___koN2fL4__ff10a0745ccafebc35d6908b13a_377db9184a4749e78c62c0e9d85281a6__original.jpg?auto=format&w=1024"]'::jsonb,
  '2025-11-06 19:00:00+00'::timestamptz
FROM product_id
UNION ALL
SELECT
  id,
  5,
  $$Alhumdulilah❤️ Received the best product.... there is nothing bad, it is the same as it was ordered... loved it ☺️ Highly recommend🙌🏻$$,
  'yasha',
  '["https://judgeme.imgix.net/quick-mart/1778947055__0__6dHU1dDJ__be16d084e1bb001ac64bcff968d_aa22e38cd10b4993833e69b17bc04d46__original.jpg?auto=format&w=1024"]'::jsonb,
  '2025-11-06 19:00:00+00'::timestamptz
FROM product_id
UNION ALL
SELECT
  id,
  5,
  $$original Product jaisa dekhayii thi same wahii bheja hai ..

Everything is good ..

fast Delivery nice packing ..

Thank u RivoMart and Seller ..$$,
  'misaal',
  '["https://judgeme.imgix.net/quick-mart/1778947055__0__WeMorzLY__299db724d4685fb8615e15751cd_6600a5411ce0407eb3a35bd236b32e25__original.jpg?auto=format&w=1024"]'::jsonb,
  '2025-11-06 19:00:00+00'::timestamptz
FROM product_id
UNION ALL
SELECT
  id,
  5,
  $$jzakallah mujhe Mera order time se pehly mil gya wo bhi Sahi salmat thanks to seller$$,
  'zoya',
  '["https://judgeme.imgix.net/quick-mart/1778947060__0__O3RCPQxE__299db724d4685fb8615e15751cd_524eba977dbf45de80f6e13d06082e35__original.jpg?auto=format&w=1024"]'::jsonb,
  '2025-11-06 19:00:00+00'::timestamptz
FROM product_id
UNION ALL
SELECT
  id,
  5,
  $$quality bht achi hai aur performance excellent hai timely delivery mili highly recommend from RivoMart..... packing perfect$$,
  'atifaslam',
  '[]'::jsonb,
  '2025-11-18 19:00:00+00'::timestamptz
FROM product_id
UNION ALL
SELECT
  id,
  5,
  $$Kl order kia or aj received ho gya fast delivery quality b achi ha jasa dekha same wasa he thathanks for seller and RivoMart....$$,
  'shahbazali',
  '[]'::jsonb,
  '2025-11-18 19:00:00+00'::timestamptz
FROM product_id
UNION ALL
SELECT
  id,
  5,
  $$love it ❤️  will definately purchase it again
Packing was reaaly good
And seller communication is satisfactory
100% recommended$$,
  'aneeza',
  '[]'::jsonb,
  '2025-11-10 19:00:00+00'::timestamptz
FROM product_id
UNION ALL
SELECT
  id,
  5,
  $$original product zabardastttt packing honest seller mashallahhhh mashallahhhh comparative too.
lazmi buy kijye mera second order bhi hey m fully satisfied$$,
  'gani',
  '[]'::jsonb,
  '2025-11-10 19:00:00+00'::timestamptz
FROM product_id
UNION ALL
SELECT
  id,
  5,
  $$Daily use ke liye perfect product hai
Original aur safe formula hai
Use karne ke baad satisfaction mili
Highly recommend har buyer ke liye$$,
  'inhal',
  '[]'::jsonb,
  '2025-11-10 19:00:00+00'::timestamptz
FROM product_id;

-- Seed reviews above are the store's existing published reviews.
update public.reviews
set status = 'published'
where author_name in (
    'shaneel', 'areeb', 'daniyal', 'yasha', 'misaal', 'zoya',
    'atifaslam', 'shahbazali', 'aneeza', 'gani', 'inhal'
)
and product_id = (
    select id from public.products
    where slug = 'orange-enzyme-exfoliating-gel-deep-cleansing-dead-skin-remover-for-smooth-glowing-skin-60g'
);
