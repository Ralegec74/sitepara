# TODO - Para Sahloul 4

- [x] Create cart + checkout payment mechanism (WhatsApp based)
  - [x] Add `checkout.html` page with cart from localStorage and WhatsApp message
  - [x] Add per-product mini page (infos + fiche technique + sorts/types)
  - [x] Create shared dataset `products.js`
  - [x] Create `product.html` details page reading `?id=`
  - [x] Update `catalogue.html` cards with link to `product.html?id=...`
  - [x] Switch checkout to backend order creation (POST /api/orders) and open returned WhatsApp link
    - [x] Build the Express backend (`backend/`) implementing `GET /api/health`,
          `GET /api/products`, `GET /api/products/:id`, `POST /api/orders`
    - [x] Wire `docker-compose.yml` + `nginx.conf` so the frontend's relative
          `fetch('/api/orders')` reaches the backend (same-origin via reverse proxy)
    - [x] Ensure cart items contain `productId` (and qty) from `catalogue.html` — was
          already correct, no change needed
    - [x] Clear cart after success — already correct, no change needed
  - [x] Fix `product.html`: it imported `PRODUCTS` as an ES module export from
        `products.js`, but that file has no `export` statement (it's a classic
        script used by `catalogue.html`) — the import silently failed and the page
        never rendered. Now reads `window.PRODUCTS` instead.
  - [x] Fix `product.html`: the script set `whatsappBuy.href = ...` but no element
        with `id="whatsappBuy"` existed in the HTML, throwing and stopping the rest
        of the script (including rendering the technical sheet and the footer year).
        Added the missing "Commander sur WhatsApp" button.

  - [ ] Improve checkout layout: grid/spacing/alignment/inputs symmetry
  - [ ] Style cart rows and totals consistently

- [ ] Backend + DB security (production deployment)
  - [x] Local Docker setup works end-to-end (`docker compose up --build`)
  - [ ] If deploying instead of self-hosting Docker: follow `VERCEL_BACKEND_GUIDE.md`
        (Vercel + managed Postgres) and set the same env vars there
  - [ ] Replace placeholder `WHATSAPP_PHONE_WA` / contact numbers with the real ones
  - [ ] Consider also serving `catalogue.html`/`product.html` from `GET /api/products`
        instead of the static `products.js` array, so there's a single source of
        truth (currently the backend has its own copy in `backend/src/products.js`,
        manually kept in sync — fine for now, but worth revisiting)
