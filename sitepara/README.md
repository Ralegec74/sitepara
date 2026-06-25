# Para Sahloul 4

Website for a local business (parapharmacy in Sahloul, Sousse, Tunisia). Mobile-first
storefront with a catalogue, a cart, and WhatsApp-based ordering — no online payment.

The order flow now goes through a small backend (Node/Express + Postgres) instead of
building the WhatsApp message in the browser, so the cart contents and product names
are validated server-side before the WhatsApp link is generated.

## Project structure

```
frontend/            static site (served by nginx) — index/catalogue/checkout/product pages
backend/              Express API (products + orders) + Postgres access
nginx.conf            reverse-proxies /api/* from the frontend container to the backend
docker-compose.yml    wires frontend + backend + postgres together
run-all-tests.cmd     smoke tests for the backend API (Windows)
```

## Run it locally (Docker)

Requirements: Docker Desktop (or Docker Engine + Compose).

```bash
docker compose up --build
```

Then open **http://localhost:8080** (not the backend port directly — the frontend's
`/api/*` calls are proxied to the backend by nginx, so the site must be loaded through
nginx for checkout to work).

- Frontend: http://localhost:8080
- Backend API directly: http://localhost:3001/api/health
- Postgres: localhost:5432 (user/pass: postgres/postgres, db: sitepara)

To stop: `Ctrl+C`, then `docker compose down` (add `-v` to also wipe the Postgres volume).

## Before going live

1. **Set your real WhatsApp number** — it currently defaults to the placeholder
   `21600000000` in two places:
   - `docker-compose.yml` → `WHATSAPP_PHONE_WA` (used by the backend to build the
     order WhatsApp link — this is the one that matters for checkout).
   - `frontend/index.html`, `frontend/catalogue.html`, `frontend/product.html` →
     `PHONE_WA` / `PHONE_E164` constants (used by the "Appeler" / "WhatsApp" contact
     buttons that don't go through checkout).
2. Update `SHOP_NAME` / `MOMO_BENEFICIARY` in `docker-compose.yml` if relevant.
3. See `TODO_BACKEND.md` and `VERCEL_BACKEND_GUIDE.md` if you'd rather deploy on
   Vercel instead of Docker (e.g. managed Postgres via Neon/Supabase).

## Testing

`run-all-tests.cmd` (Windows) builds and starts just `postgres` + `backend`, then runs
smoke tests against `GET /api/health`, `GET /api/products`, `GET /api/products/:id`,
and `POST /api/orders` (happy path + a validation-error case).
