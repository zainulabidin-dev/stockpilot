# StockPilot — Architecture

## Overview

StockPilot is a single-page React client talking to a JSON REST API
(Express). In production both ship in one deployment: the client build is
served as static files and the API runs as a serverless function under
`/api`, so the browser only ever talks to one origin.

```
Browser (React + Vite)
        │  fetch /api/*
        ▼
Express app (server/src/app.js)
        │
        ├── routes/        thin HTTP layer: parse, call service, set status
        ├── services/      StockService — all business rules
        └── store/         MemoryStore (demo) | MongoStore (Mongoose)
```

## Layers

### Routes (`server/src/routes/`)
One router per resource (`products`, `movements`, `suppliers`) plus
`/api/health` and `/api/stats` in `app.js`. Routes contain no business
logic; they forward to the service and let the error middleware translate
typed errors into status codes.

### Service (`server/src/services/stockService.js`)
Every rule lives here, independent of HTTP and storage:

- Product validation, SKU normalisation (upper-case) and uniqueness (409).
- Stock status derivation: `out` at zero, `low` at or below the reorder
  level, otherwise `in`.
- Movement recording: stock adjusts atomically with the ledger entry;
  stock-out beyond stock on hand is rejected with 422 and changes nothing.
- Opening stock and manual stock edits also write ledger entries, so the
  movement history explains every unit.
- Deleting a product keeps its movements (name/SKU are snapshotted).
- Supplier duplicate-name guard; a supplier with products cannot be deleted.
- Stats aggregation: KPIs, per-category units/value, reorder watch list.

### Store (`server/src/store/`)
A small async interface (`listProducts`, `createMovement`, …) with two
implementations:

- `MemoryStore` — default zero-setup mode. Seeds demo data on start; data
  resets on restart. Used by the tests.
- `MongoStore` — Mongoose schemas for products, suppliers and movements,
  enabled by setting `MONGODB_URI`. Documents keep the same plain-object
  shape (string `id`, ISO timestamps) as the memory store.

### Validation (`server/src/utils/validation.js`)
Pure functions that clean and check input, throwing `ValidationError`
(400). The client mirrors these rules for instant feedback, but the server
is the source of truth.

### Client (`client/src/`)
- `hooks/useStockPilot.js` loads products, movements, suppliers and stats
  together and refreshes after every mutation, so all views show
  server-verified numbers. It owns loading/error state.
- `views/` — Overview, Products, Movements, Suppliers.
- `components/` — sidebar, KPI cards, hand-rolled category bar chart,
  reorder list, movement feed, product table, modal forms, state views.
- `lib/` — API client (timeout + friendly errors), formatting, CSV export.
- `styles/index.css` — the whole design system: warm paper, ink, deep teal,
  amber accents; serif display type over a system sans.

## Security notes

- `x-powered-by` disabled; security headers on every response
  (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`,
  `Permissions-Policy`, restrictive CSP for the JSON API).
- CORS restricted to configured client origins (plus the deployment's own
  Vercel origins).
- JSON body capped at 100 KB; malformed JSON returns 400.
- No secrets in code or in the repo; `MONGODB_URI` comes from the
  environment. `.env` files are git-ignored; only `.env.example` ships.
- There is deliberately no authentication in this portfolio build — it is a
  single-team demo workspace. A production version would add login and
  per-user workspaces before holding real inventory.

## Data model

**Product** — `id, name, sku (unique), category, supplierId, unitCost,
unitPrice, stock, reorderLevel, createdAt, updatedAt`
(+ derived `status`, `stockValue`, `supplierName` in API responses)

**Supplier** — `id, name, contactEmail, phone, leadTimeDays, createdAt,
updatedAt` (+ derived `productCount`, `unitsOnHand`)

**Movement** — `id, productId, productName, sku, type (in|out), quantity,
reason, stockAfter, createdAt`
