# RivoMart

RivoMart is a separate online store for Pakistan. This repository does not change any older store.

- Orders go to WhatsApp: **0342-0358586**
- Cash on Delivery across Pakistan
- Every product has its own clean link for ads: `#/product/<slug>`
- Simple order form: Name, Phone, City, Address, Quantity

## Database (Supabase)

Products and orders live in Supabase:

- `supabase/schema.sql` creates the `products` and `orders` tables with Row Level
  Security: customers can read active products and place orders, but cannot read orders.
- `supabase-config.js` holds the project URL and the **publishable (anon) key only**.
  Never put the secret / service_role key in this repo.
- An order is saved to Supabase first, then WhatsApp opens with the same order code.
- If Supabase is not configured, the store falls back to the local list in `products.js`.

## Add a product

Add a row to the `products` table in Supabase (real name, real price, unique `slug`),
or edit `products.js` for the local fallback list.
Only list real products — no fake discounts, no fake claims.

## Run locally

Open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8000
```

## Deploy

This is a static site. It can be deployed as-is on Vercel, Netlify or GitHub Pages.
