# ARAM Telecom – Production Checklist

## Before deploy
- [ ] New strong `JWT_SECRET` and `JWT_REFRESH_SECRET`.
- [ ] `backend/.env` and `frontend/.env` filled from the `.env.example` files.
- [ ] `CLIENT_URL`, `SITE_URL` and `VITE_SITE_URL` point to the real store domain.
- [ ] `RESEND_FROM` uses a domain verified in Resend (or SMTP settings are filled).
- [ ] `npm run setup:catalog` has been run once.
- [ ] `npm run cleanup:brand -- --apply` has removed the old Melora name and disabled old `@melora.com` accounts (run without --apply first to review).
- [ ] `npm run cleanup:bags` reviewed, then `npm run cleanup:bags -- --apply` has removed the old bag products and categories.
- [ ] Custom domain connected (frontend on `www`, API on `api.`) and `VITE_API_URL` points to it.
- [ ] Admin and cashier accounts created with `npm run create:staff` (strong passwords).
- [ ] In the admin panel: store email, phone, WhatsApp number, address, IBAN and account holder.

## Server
- [ ] Backend runs under `pm2` (`ecosystem.config.cjs`).
- [ ] Nginx in front (`nginx.aram.conf.example`) with HTTPS.
- [ ] MongoDB Atlas IP access list limited to the server.

## Health checks
- `GET /` – API banner
- `GET /healthz` – liveness
- `GET /readyz` – readiness

## Security
- Never commit `.env` files.
- Change staff passwords after handing over accounts.
- Product cost prices are only returned to admin and cashier accounts.

## Final verification
- [ ] Browse each section: phones, used phones, PlayStation, accessories.
- [ ] Add to cart → checkout (cash on delivery) → order appears in admin.
- [ ] Apply a coupon at checkout as a guest.
- [ ] Change an order status and confirm the customer receives the email.
- [ ] Cashier: open a shift, make a sale, close the shift.
- [ ] Product images load (Cloudinary).
