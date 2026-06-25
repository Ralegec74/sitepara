# Implement backend + DB on Vercel (WhatsApp orders + secured products/orders)

This repo is currently **static HTML**. To protect orders/products with a real database, you must add a **server/API** on Vercel.

## 0) What you will build
- A Vercel project with:
  - API routes (Node/Next.js API)
  - Database (Postgres) for products + orders
  - Frontend uses your existing static pages, but fetches products from API and submits orders to API.

## 1) Choose stack (recommended)
**Recommended:** Next.js on Vercel + Postgres.
- Next.js API routes are easy on Vercel.
- Postgres can be hosted via:
  - Supabase
  - Neon
  - Railway Postgres

## 2) Create the Vercel project
1. Create a new repo on GitHub (recommended).
2. Push your current folder contents.
3. In Vercel dashboard:
   - **New Project** → import Git repository
   - Framework preset: **Next.js** (if you scaffold Next.js; see section 3)

## 3) Scaffold a Next.js backend
From your local machine (or inside a new folder), run:
- `npx create-next-app@latest` (choose TypeScript optionally)

Then:
- Put your API files in `app/api/*/route.ts` (App Router) or `pages/api/*` (Pages Router).
- Keep your existing static files (index.html, catalogue.html, checkout.html, product.html, styles.css, products.js) under `public/`.
  - Example: `public/index.html`, `public/checkout.html`, etc.

### Option A (recommended): keep your pages as static files
- Put all current HTML/CSS/JS into `public/`.
- Add API endpoints separately.

### Example structure
```
public/
  index.html
  catalogue.html
  checkout.html
  product.html
  styles.css
  products.js

app/
  api/
    products/route.ts
    products/[id]/route.ts
    orders/route.ts
```

## 4) Connect Postgres
1. Create a Postgres DB (Supabase/Neon).
2. Add env vars in Vercel:
   - `DATABASE_URL=...`
3. Use a DB library:
   - `@vercel/postgres` (simple) OR
   - `pg` + connection string OR
   - Prisma (heavier but structured)

### Minimal without ORM (fast)
- Use `pg` or `@vercel/postgres`.

## 5) Database schema (example)
### products
- `id` (text, stable)
- `cat` (text)
- `name` (text)
- `desc` (text)
- `fiche_technique` (jsonb)
- `sorts` (jsonb)

### orders
- `id` (uuid)
- `buyer_name`
- `buyer_phone`
- `buyer_notes`
- `payment_method` enum/text: `boutique|link|momo`
- `payment_url` nullable (only store if allowed)
- `momo_ref` nullable
- `items` jsonb (array of {productId, qty, snapshotName})
- `created_at`

**Security rule:** only backend has write access to orders/products.

## 6) Implement API routes
### GET /api/products
- Return product list (only what the frontend needs)

### GET /api/products/:id
- Return single product

### POST /api/orders
Accept JSON like:
```json
{
  "buyerName":"Ahmed",
  "buyerPhone":"20123456",
  "buyerNotes":"...",
  "paymentMethod":"boutique",
  "paymentUrl":null,
  "momoRef":null,
  "cartItems":[{"productId":"creme-hydratante-visage","qty":2}]
}
```
Server tasks:
- Validate lengths & formats
- Validate paymentMethod is allowed
- Validate cartItems is an array
- Validate each productId exists in DB
- Validate qty bounds (e.g., 1..20)
- Normalize data
- Store order in DB
- Generate WhatsApp link/message **server-side** and return it.

Response example:
```json
{
  "orderId":"uuid...",
  "whatsappLink":"https://wa.me/216XXXXXXXX?text=..."
}
```

## 7) Update your frontend to call backend
### Cart
- You can keep localStorage cart, but store **productId + qty**, not product names.
- Currently, your code stores `name` in cart (`ps4_cart`).

Update `catalogue.html` cart add:
- when clicking “Panier”, store `{ productId, qty }`.

### Checkout
Replace client-side WhatsApp message building:
- Instead of `createWhatsAppOrderMessage()` in `checkout.html`, do:
  1. read cart from localStorage
  2. send `POST /api/orders`
  3. receive `whatsappLink`
  4. `window.open(whatsappLink, '_blank', 'noopener')`

## 8) Security hardening checklist (must-do)
On API routes:
- Input validation (length, type, allowed values)
- Rate limiting (per IP) for POST /api/orders
- CSRF strategy if you use cookies (if pure token-based, less relevant)
- Never trust client cart values
- Do not store secrets in frontend

On Vercel:
- Add headers (CSP, X-Frame-Options, etc.)
- Ensure DB credentials only in environment variables

## 9) Environment variables (example)
Set in Vercel:
- `DATABASE_URL`
- `WHATSAPP_PHONE_E164` (server-side)
- `WHATSAPP_PHONE_WA` (server-side)
- Optional: `WHATSAPP_TEMPLATE` or any provider keys

## 10) Deploy
1. Commit changes to GitHub
2. Vercel detects and deploys automatically
3. Verify API endpoints in browser:
   - visit `/api/products`
4. Test full flow:
   - add products → checkout → backend stores order → WhatsApp link opens

---
## What I need from you to implement the code in your repo
- Confirm you’re okay switching to a Vercel Next.js structure:
  - move HTML files under `public/`
  - add `app/api/*` routes
- Confirm whether you want **Admin pages** now or later (to manage products/orders)

