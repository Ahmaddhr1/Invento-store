# Invento Store

The online shop for an Invento business. Products, prices, sales, stock and
orders all live in the shop's Invento app; this site only shows them and sends
orders back. It has no database and no admin of its own: everything is
controlled from **Invento -> Settings -> Website**.

## How it connects

```
Customer's browser ──> Invento Store (this repo, on Vercel)
                          │  GET  /api/public/store         (catalog, cached 60s)
                          │  POST /api/public/store/orders  (checkout)
                          ▼
                       Invento app (INVENTO_URL, e.g. https://mdft.vercel.app)
```

- The catalog never contains cost prices or hidden products.
- Prices are always set by Invento (sales included). The browser only sends
  product ids and quantities.
- An online order arrives in Invento as a **draft** (Orders -> Drafts, marked
  "Online order") with the customer's name, phone and address. Stock doesn't
  move until the shop finalizes it, either for a customer or as a paid walk-in sale.
- Until the store is published in Invento, every page shows "Opening soon".

## Deploy on Vercel

1. Import this repository in Vercel (framework: Next.js, no build settings needed).
2. Add the environment variables:

   | Variable | Value |
   | --- | --- |
   | `INVENTO_URL` | The Invento app's address, e.g. `https://mdft.vercel.app` |
   | `STORE_KEY` | Optional. A long random text; set the **same** value as `STORE_KEY` on the Invento app so only this store can read the catalog and send orders. |

3. Deploy, then copy the store's address.
4. In Invento: **Settings -> Website** -> paste the address in *Store address*,
   fill in the homepage, contact and footer links, and switch **Published** on.

Changes made in Invento show on the store within about a minute.

## What the shop controls (Settings -> Website)

- Layout: Showroom (furniture: full-screen hero, rooms, slow fabric wipes), Lookbook (clothing: photo collage, sizes on hover) or Classic; Automatic picks the one for the edition
- Name, tagline, logo, accent color, theme (ivory / stone / night), motion (full / subtle / off), English or Arabic (right-to-left)
- Announcement bar, hero (photo, title, button), main product, "our story" block
- Homepage sections and their order: categories, featured, new arrivals, on sale, all products, story
- Featured, hidden and "new" products; new badge by age (days) or by hand; hide out-of-stock
- Sales with start and end dates (whole store, a category, or chosen products; percent or amount)
- Badges: sale, new, low stock (with "only N left"), made to order
- Contact details, social and other links: the footer rearranges itself around what's filled in
- Pages (delivery, returns, about...), each optionally linked from the footer
- Checkout on/off (off sends the cart on WhatsApp), delivery fee, a note
- Search and sharing title, description and image

## Develop

```bash
npm install
cp .env.example .env.local   # point INVENTO_URL at a running Invento
npm run dev
```

The shop loads 24 products at a time (more as you scroll, or "Load more"),
and its search waits until typing stops, then asks Invento, which searches
names, brands, categories, departments, tags, descriptions and sizes/colors.

Pages: `/` home, `/shop` (search, departments, categories, brands, sort, numbered pages),
`/categories` and `/categories/[id]`, `/brands` and `/brands/[name]` (each with its own products), `/p/[id]` product,
`/checkout`, `/pages/[slug]`. The cart is kept in the visitor's browser.
