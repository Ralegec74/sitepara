# Backend + DB security (Vercel)

## Goal
Add a backend with a secured database so **products and orders** are protected server-side.

## Status
Implemented locally with Docker (Express + Postgres) — see `README.md` for how to run
it with `docker compose up --build`. The steps below are kept for reference and for
anyone who wants to deploy on Vercel instead (see `VERCEL_BACKEND_GUIDE.md`).

## Important constraints (current repo)
- ~~This repo is currently a **static frontend** (plain HTML/JS).~~ The repo now has a
  `backend/` folder (Express + `pg`) alongside the static `frontend/` folder.

## Steps
- [x] Scaffold backend (Node/Express) — `backend/` (Next.js API routes are also an
      option if you migrate to Vercel, see `VERCEL_BACKEND_GUIDE.md`)
- [x] Add database (Postgres) connection + environment variables
      (`DATABASE_URL` in `docker-compose.yml` / `backend/.env.example`)
- [x] Create schema:
  - [x] products table (id, cat, name, desc, fiche_technique[], sorts[])
  - [x] orders table (buyer fields, cart snapshot as `items` jsonb, paymentMethod, timestamps)
- [x] Implement API routes:
  - [x] GET /api/products (public)
  - [x] GET /api/products/:id (public)
  - [x] POST /api/orders (validates input, stores order, returns WhatsApp link)
- [x] Implement input validation (lengths, allowed payment methods, qty bounds 1-20,
      max 50 cart lines, product existence check against the DB)
- [ ] Add rate limiting on POST /api/orders (not yet implemented — recommend
      `express-rate-limit` before exposing this publicly on the internet)
- [x] Update frontend:
  - [x] Update checkout to submit order to backend and open returned WhatsApp link
        (`checkout.html` already did this; just needed the backend to exist)
  - [ ] Replace inline PRODUCTS usage in `catalogue.html`/`product.html` with fetch
        from `/api/products` (still using the static `products.js` array — works,
        but is a second source of truth alongside `backend/src/products.js`)
- [x] Remove sensitive constants from frontend — the WhatsApp number used for the
      *order* message is now generated server-side (`WHATSAPP_PHONE_WA` env var on
      the backend). The contact-page numbers (Appeler/WhatsApp buttons on
      index/catalogue/product pages) are unrelated to checkout and still live
      client-side, which is fine since they're not sensitive.
- [ ] Add basic security headers (CSP) — not yet added to `nginx.conf`
- [x] Test end-to-end (add → checkout → WhatsApp link → order stored) —
      `run-all-tests.cmd` covers the backend API directly
- [x] Document deployment steps — see `README.md` (Docker) and
      `VERCEL_BACKEND_GUIDE.md` (Vercel alternative)
