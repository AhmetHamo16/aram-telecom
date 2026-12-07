# ARAM Telecom: storefront, admin and cashier

React 19 + Vite + Tailwind. Three parts share one app:

- `src/pages/public`: the store (Arabic, Turkish and English, right-to-left for Arabic)
- `src/pages/admin`: products, orders, settings and reports
- `src/pages/cashier`: the in-store till (barcode scanner, shifts, receipts)

## Run

```
npm install
npm run dev      # http://localhost:5174, talks to the API on :5050
npm run build    # writes dist/, which the backend serves in production
npm test         # price rules
```
