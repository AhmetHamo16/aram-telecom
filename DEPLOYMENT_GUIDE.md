# ARAM Telecom – Deployment Guide

ARAM is an online store for new phones, used phones, PlayStation and mobile accessories,
with an admin panel and an in-store cashier (POS).

- `backend/` – Express 5 + MongoDB API
- `frontend/` – React 19 + Vite storefront, admin panel and cashier

## 1. Backend environment
Copy `backend/.env.example` to `backend/.env` and fill it in.

Required:
- `NODE_ENV=production`, `PORT=5000`
- `CLIENT_URL` and `SITE_URL` – the public store address, e.g. `https://aram-telecom.com`
- `CLIENT_URLS` – extra origins (e.g. the `www` variant), comma separated
- `MONGODB_URI`
- `JWT_SECRET`, `JWT_REFRESH_SECRET` – long random strings

Email (order status and password reset):
- Resend: `RESEND_API_KEY` and `RESEND_FROM` (an address on a domain verified in Resend), or
- SMTP: `EMAIL_HOST`, `EMAIL_PORT`, `EMAIL_SECURE`, `EMAIL_USER`, `EMAIL_PASS`, `EMAIL_FROM`
- Until the domain is ready, Gmail SMTP works: `EMAIL_HOST=smtp.gmail.com`, `EMAIL_PORT=465`, `EMAIL_USER=aramtelekom@gmail.com`, `EMAIL_PASS` = a Google *app password* (Google account → Security → 2-Step Verification → App passwords).
- `STORE_EMAIL=aramtelekom@gmail.com`: customer replies to store emails go to this inbox.

Store contact: email `aramtelekom@gmail.com`, phone / WhatsApp `0505 560 00 66`. `npm run cleanup:brand -- --apply` fills them in where they are empty; they can be changed later in Admin → Content.

Images: `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`.

## 2. Frontend environment
Copy `frontend/.env.example` to `frontend/.env`:
- `VITE_API_URL=https://your-domain.com/api`
- `VITE_SITE_URL=https://your-domain.com` (needed to generate `sitemap.xml`)
- `VITE_WHATSAPP_NUMBER` (optional fallback; the live number is set in Admin → Content)

## 3. First-time setup
```powershell
cd backend
npm install
npm run setup:catalog          # creates the store categories (phones, used phones, PlayStation, ...)
npm run cleanup:brand          # report of old "Melora" texts; add -- --apply to replace them
npm run cleanup:bags           # report of old bag products/categories; add -- --apply to delete them
$env:STAFF_PASSWORD = "a-strong-password"
npm run create:staff -- --role admin --email aramtelekom@gmail.com --name "ARAM"
npm run create:staff -- --role cashier --email cashier@your-domain.com --name "Cashier"
```
`setup:catalog` only adds missing categories and `create:staff` never deletes users, so both are safe to re-run.
Any address works for staff, including a Gmail address; password-reset emails go to that inbox.
Running `create:staff` again with the same email resets that account's password.

## 3b. Custom domain (Railway)
Use one domain for both services so the login cookie stays first-party:

| Address | Railway service |
|---|---|
| `www.your-domain.com` (and the bare domain) | frontend |
| `api.your-domain.com` | backend |

1. In each Railway service: Settings → Networking → Custom Domain, add the address and create the DNS record Railway shows (CNAME) at your domain registrar.
2. Backend variables: `CLIENT_URL=https://www.your-domain.com`, `CLIENT_URLS=https://your-domain.com`, `SITE_URL=https://www.your-domain.com`.
3. Frontend variables: `VITE_API_URL=https://api.your-domain.com/api`, `VITE_SITE_URL=https://www.your-domain.com`, then redeploy the frontend (Vite reads them at build time).
4. Resend: add the domain, create its DNS records, then set `RESEND_FROM=ARAM Telecom <no-reply@your-domain.com>`.

## Barcodes
- Each product, and each colour / capacity option, can have its own barcode (letters, digits, dashes; 4–32 characters). The admin form can generate one, or scan the code printed on the box.
- A barcode can only belong to one product or option; the server rejects duplicates.
- Products → *Print Barcode* prints a label for the product and every option that has a code.
- Cashier: scan into the scanner field (Alt+B). The exact option is added to the sale; codes are looked up across the whole catalog.

## 4. Build and run
```powershell
npm install
npm run build:web
pm2 start ecosystem.config.cjs
pm2 save
```

## 5. Nginx
Use `nginx.aram.conf.example` as the base config:
- serve `frontend/dist`
- proxy `/api` and `/uploads` to the backend on `127.0.0.1:5000`

## 6. Store catalog
| Section | Slug |
|---|---|
| Phones | `phones` |
| Used phones | `used-phones` |
| PlayStation & gaming | `playstation` |
| Tablets | `tablets` |
| Smartwatches | `smartwatches` |
| Audio | `audio` |
| Chargers & cables | `chargers` |
| Power banks | `power-banks` |
| Cases & protection | `cases` |
| Accessories | `accessories` |

A phone with condition *used* or *refurbished* is shown under **Used phones** even if it is in the Phones category.
For used phones, fill in battery health and warranty in the product form.

## 7. Development
```powershell
npm run dev                      # backend + frontend
cd backend; npm run test:orders  # order service tests (in-memory MongoDB)
```
Set `ARAM_DEV_DB=1` to use a local database at `mongodb://127.0.0.1:27019/aram_dev`; `npm run seed:dev` fills it with sample products.
