# RivoMart

RivoMart is a separate online store for Pakistan. This repository does not change any older store.

- Orders go to WhatsApp: **0342-0358586**
- Cash on Delivery across Pakistan
- Every product has its own clean link for ads: `#/product/<slug>`
- Simple order form: Name, Phone, City, Address, Quantity

## Add a product

Edit `products.js` and add one entry with a real product name, real price and a unique `slug`.
Only list real products — no fake discounts, no fake claims.

## Run locally

Open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8000
```

## Deploy

This is a static site. It can be deployed as-is on Vercel, Netlify or GitHub Pages.
