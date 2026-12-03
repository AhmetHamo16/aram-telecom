# ARAM Telecom

Online store, admin panel and in-store cashier (POS) for a phone shop: new and used phones, PlayStation and mobile accessories.
Arabic, English and Turkish, with full right-to-left support.

![Storefront](docs/screenshots/store-home.png)

## Screenshots

| Admin dashboard | Product management |
|---|---|
| ![Admin dashboard](docs/screenshots/admin-dashboard.png) | ![Products with options, stock and barcodes](docs/screenshots/admin-products.png) |

| Cashier (POS) with barcode scanner | Product page |
|---|---|
| ![Cashier POS](docs/screenshots/pos.png) | ![Product page](docs/screenshots/product.png) |

<p align="center"><img src="docs/screenshots/store-mobile-ar.png" alt="Arabic mobile storefront (right-to-left)" width="300" /></p>

<p align="center"><sub>Screenshots use sample demo data.</sub></p>

## Features

**Store**
- Catalog by department and brand, search, filters, offers and a "deal of the day"
- Product pages with colour / capacity options, condition (new, used, refurbished), battery health and warranty for used phones
- Cart, wishlist, coupons and cash-on-delivery checkout with order tracking
- WhatsApp ordering and support, SEO metadata and a generated sitemap

**Admin panel**
- Products with images, options, stock and per-option barcodes; bulk actions and duplication
- Orders with status flow (pending → confirmed → shipped → delivered), CSV export and email updates
- Categories, coupons, page content, store settings, users and roles, activity log, dashboard

**Cashier (POS)**
- Shifts, fast sales and receipts
- Barcode scanning across the whole catalog; Code 39 label printing for every product option

**Security**
- JWT access tokens with rotating refresh cookies and "log out everywhere"
- Rate limiting on login and public write endpoints, strict input validation (zod), NoSQL-operator stripping
- Raster-only image uploads, HTML escaping in printed documents, secrets redacted from the activity log

## Stack

| Part | Technology |
|---|---|
| Frontend | React 19, Vite 7, Tailwind CSS 4, Zustand, React Router 7 |
| Backend | Node.js, Express 5, MongoDB with Mongoose 9, zod |
| Media and email | Cloudinary, Resend or SMTP |
| Tests | Node test runner with an in-memory MongoDB |

## Getting started

```bash
npm install
npm install --prefix frontend
cp backend/.env.example backend/.env      # fill in MongoDB, JWT secrets, email, Cloudinary
cp frontend/.env.example frontend/.env
npm run dev                                # API on :5000, store on :5173
```

Useful scripts (run in `backend/`):

| Command | What it does |
|---|---|
| `npm run setup:catalog` | Creates the store departments |
| `npm run create:staff` | Creates an admin or cashier account (password from `STAFF_PASSWORD`) |
| `npm run seed:dev` | Fills a local database with sample products |
| `npm run test:orders` | Runs the order service tests |

Deployment steps, custom domain and email setup: [DEPLOYMENT_GUIDE.md](DEPLOYMENT_GUIDE.md) and [PRODUCTION_CHECKLIST.md](PRODUCTION_CHECKLIST.md).
