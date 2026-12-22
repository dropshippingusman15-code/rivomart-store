-- Insert reviews for Orange Enzyme Exfoliating Gel.
-- Source: Judge.me widget data from the live Rivo Mart Shopify product page.

alter table public.reviews add column if not exists images jsonb null;
create index if not exists idx_reviews_product_id on public.reviews using btree (product_id);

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
