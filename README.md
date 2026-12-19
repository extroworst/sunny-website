# Sunny Footwear

A full-stack footwear storefront and admin portal for **Sunny Footwear**, built with Next.js 16 and deployed on **Cloudflare Workers** via [OpenNext](https://opennext.js.org/cloudflare).

**🌐 Live website:** [https://sunny-footwear.extroworst.workers.dev/](https://sunny-footwear.extroworst.workers.dev/)

**🔐 Admin / back end:** [https://sunny-footwear.extroworst.workers.dev/admin/login](https://sunny-footwear.extroworst.workers.dev/admin/login)

**Repository:** [https://github.com/extroworst/sunny-website](https://github.com/extroworst/sunny-website)

---

## What's included

### Storefront

- Responsive home page with hero, categories, new arrivals, bestsellers, editorial sections and newsletter signup
- Shop with filtering and sorting by gender, product type, size, colour, price and badge
- Product detail pages with galleries, size guide, JSON-LD structured data, related products and recently viewed
- Search (overlay + full page), cart, wishlist and a WhatsApp-assisted checkout flow
- Order confirmation, order lookup and order tracking pages
- Customer accounts: register, login, password reset placeholder, profile, addresses and order history
- Content pages: About, Contact, FAQ, Shipping and Returns
- SEO: `robots.txt` and a dynamic sitemap built from the active product catalog

### Admin portal (`/admin`)

Live at [https://sunny-footwear.extroworst.workers.dev/admin/login](https://sunny-footwear.extroworst.workers.dev/admin/login). Sign in with an admin account — storefront customer accounts cannot access this area.

- Session-protected dashboard with role checks (`ADMIN` + active)
- Product management: create/edit, status changes, bulk actions, merchandising (bestsellers, new arrivals, priority)
- Inventory with stock-adjustment history, categories, discounts and customers
- Orders with status and tracking updates, analytics, audit logs, API keys, security and settings
- Optional R2-backed product image uploads (disabled by default — see [Caveats](#caveats))

---

## Tech stack

| Area | Choice |
| --- | --- |
| Framework | Next.js 16 (App Router), React 19, TypeScript 5 |
| Runtime / hosting | Cloudflare Workers + OpenNext (`@opennextjs/cloudflare`), Wrangler 4 |
| Database | Cloudflare D1 (SQLite) — users, catalog, orders, settings, audit |
| Styling | Tailwind CSS v4 |
| Motion / UI | `motion`, `gsap`, `lenis`, `lucide-react` |
| Auth | `jose` JWT (HS256) in HttpOnly cookies, PBKDF2-SHA256 password hashing |
| Validation / QA | ESLint 9, Puppeteer-based scripts in `scripts/` |

---

## Project structure

```text
.
├── migrations/            # D1 schema migrations (0001–0005)
├── public/                # Static assets: brand, product images, _headers
├── scripts/               # Data generation, admin seeding and QA scripts
├── src/
│   ├── app/               # App Router pages and API routes
│   │   ├── shop/ product/ cart/ account/ ...  # Storefront pages at the app root
│   │   ├── admin/         # Admin login and protected (dashboard) pages
│   │   └── api/           # Auth, catalog search, orders and admin APIs
│   ├── components/        # Site, home, product, cart, account and admin UI
│   └── lib/
│       ├── server/        # D1 access, sessions, admin guards, catalog, storage, ops
│       ├── data.gen.ts    # Generated seed catalog
│       └── ...            # Domain helpers (cart, products, checkout, brand, ...)
├── .env.example           # Environment variable template
├── cloudflare-env.d.ts    # Generated Cloudflare binding types
├── next.config.ts
├── open-next.config.ts
├── wrangler.jsonc         # Worker name, bindings and D1 database
└── package.json
```

---

## Getting started

### Prerequisites

- Node.js 20.9+ (required by Next.js 16) and npm
- A Cloudflare account for D1/production deploys (local UI work works without one)

### 1. Install

```bash
npm install
```

### 2. Configure environment

Copy `.env.example` to `.dev.vars` and fill in the values:

```bash
cp .env.example .dev.vars
```

`.dev.vars` is gitignored — never commit it.

### 3. Set up local D1

With Wrangler authenticated, create/prepare the local database and apply all migrations:

```bash
npx wrangler d1 execute sunny-footwear-auth --local --file=./migrations/0001_create_users.sql
npx wrangler d1 execute sunny-footwear-auth --local --file=./migrations/0002_admin_portal.sql
npx wrangler d1 execute sunny-footwear-auth --local --file=./migrations/0003_product_redirects.sql
npx wrangler d1 execute sunny-footwear-auth --local --file=./migrations/0004_product_image_metadata.sql
npx wrangler d1 execute sunny-footwear-auth --local --file=./migrations/0005_product_priority.sql
```

### 4. Seed a local admin

Set `ADMIN_DEV_EMAIL` and `ADMIN_DEV_PASSWORD` in `.dev.vars`, then:

```bash
node scripts/seed-dev-admin.mjs
```

The seeded account must exist in local D1 with the `ADMIN` role. In local dev you can leave the password blank when signing in at `/admin/login` — this bypass is gated by `NEXTJS_ENV=development`/`test` and never applies in production.

```bash
npm run dev
```

Open `http://localhost:3000` for the storefront and `http://localhost:3000/admin/login` for the admin portal.

To run the Cloudflare worker build locally instead:

```bash
npm run preview
```

---

## Environment variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `AUTH_SECRET` | Yes | HS256 signing secret for session JWTs (min 32 characters) |
| `ADMIN_SETUP_KEY` | Production | Secret for `POST /api/admin/bootstrap` to create/promote admins |
| `ADMIN_DEV_EMAIL` | Local | Email used by `scripts/seed-dev-admin.mjs` |
| `ADMIN_DEV_PASSWORD` | Local | Password used by `scripts/seed-dev-admin.mjs` (min 8 characters) |
| `NEXTJS_ENV` | No | Set to `development`/`test` to enable local admin hints and dev fallbacks |
| `R2_ENABLED` | No | Set to exactly `true` to enable R2 image storage (requires the `MEDIA_BUCKET` binding) |

Generate a secret with:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

---

## Database

The D1 database `sunny-footwear-auth` is bound as `DB` in `wrangler.jsonc`. Migrations:

| Migration | Adds |
| --- | --- |
| `0001_create_users.sql` | `users` |
| `0002_admin_portal.sql` | User roles/status plus `categories`, `admin_products`, `admin_product_variants`, `admin_product_images`, `inventory_movements`, `orders`, `discounts`, `api_keys`, `audit_logs`, `settings` |
| `0003_product_redirects.sql` | `product_redirects` (old slug → new slug) |
| `0004_product_image_metadata.sql` | `object_key` and `alt_text` on product images |
| `0005_product_priority.sql` | `priority` and merchandising indexes on `admin_products` |

The product catalog is seeded from `src/lib/data.gen.ts` into D1 on first read, then admin edits in D1 become the source of truth. If D1 is unavailable, the storefront falls back to the static seed catalog.

---

## Authentication

- Sessions are JWTs signed with `AUTH_SECRET` and stored in the HttpOnly cookie `sf-session` (7-day lifetime, `SameSite=Lax`).
- Customers and admins share the `users` table; admins require `role = ADMIN` and `is_active = 1`.
- Admin state-changing APIs additionally require the `x-admin-request: 1` header.
- The first admin can be provisioned via `POST /api/admin/bootstrap` using `ADMIN_SETUP_KEY`, or locally via the seed script.

---

## Deployment

The app is deployed as the Cloudflare Worker **`sunny-footwear`**. Configuration lives in `wrangler.jsonc` (D1 binding `DB`, assets, self service binding and images binding).

```bash
# Interactive login if needed
npx wrangler login

# Set production secrets
npx wrangler secret put AUTH_SECRET
npx wrangler secret put ADMIN_SETUP_KEY

# Apply migrations to the remote D1 database
npx wrangler d1 execute sunny-footwear-auth --remote --file=./migrations/0001_create_users.sql
npx wrangler d1 execute sunny-footwear-auth --remote --file=./migrations/0002_admin_portal.sql
npx wrangler d1 execute sunny-footwear-auth --remote --file=./migrations/0003_product_redirects.sql
npx wrangler d1 execute sunny-footwear-auth --remote --file=./migrations/0004_product_image_metadata.sql
npx wrangler d1 execute sunny-footwear-auth --remote --file=./migrations/0005_product_priority.sql

# Build and deploy
npm run deploy
```

Useful commands: `npm run preview` (local OpenNext preview), `npm run upload` (build + upload without deploying), and `npm run cf-typegen` (regenerate `cloudflare-env.d.ts` after binding changes).

---

## Scripts

| Script | Purpose |
| --- | --- |
| `npm run dev` | Next.js development server |
| `npm run build` | Production Next.js build |
| `npm run start` | Serve the production Next.js build |
| `npm run lint` | ESLint |
| `npm run preview` | Build and preview the OpenNext worker locally |
| `npm run deploy` | Build and deploy to Cloudflare Workers |
| `npm run upload` | Build and upload a worker version |
| `npm run cf-typegen` | Regenerate Cloudflare binding types |
| `node scripts/generate-data.mjs` | Scrape sunnyfootwear.in and regenerate `src/lib/data.gen.ts` |
| `node scripts/check-assets.cjs` | Verify generated product image references exist in `public/` |
| `node scripts/seed-dev-admin.mjs` | Seed the local dev admin account |
| `node scripts/storefront-qa.mjs` | Puppeteer storefront smoke/QA checks |
| `node scripts/e2e-admin-storefront.mjs` | End-to-end admin + storefront checks |

Additional QA helpers live in `scripts/` (`integration-qa.mjs`, `admin-mobile-qa.mjs`, `mobile-overflow-check.mjs`, `order-bridge-qa.mjs`, `authtest.mjs`, and others). Most expect the app running at `http://127.0.0.1:3000`.

---

## Caveats

- **R2 image uploads are currently disabled.** The `MEDIA_BUCKET` R2 binding is commented out in `wrangler.jsonc` and `R2_ENABLED` defaults to `false`; admin upload returns a friendly 503 and `/media/[...path]` returns 404 until R2 is enabled. To enable: create the bucket (`npx wrangler r2 bucket create sunny-media`), uncomment the `r2_buckets` block in `wrangler.jsonc`, redeploy, and set `R2_ENABLED=true`.
- **Payments are not integrated.** Checkout records orders with `pending` payment status; order placement and tracking work, but no gateway is wired in.
- **`robots.ts` and `sitemap.ts` currently reference `https://sunnyfootwear.in`.** Update those files if the canonical domain should be the Workers URL or a custom domain.
- The catalog fallback can mask missing D1 migrations during local development — apply all migrations before trusting local admin/catalog behaviour.
