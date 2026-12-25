# StockPilot — Inventory Operations Dashboard

StockPilot replaces the stock spreadsheet for a small shop or warehouse team:
one place to see what you hold, what it is worth, what is running low, and
every unit that moved in or out — with the reason it moved.

Built with React + Vite on the client and Node + Express on the server, with
MongoDB persistence via Mongoose when `MONGODB_URI` is set.

**Live demo:** https://stockpilot-beta-five.vercel.app

> **Demo data disclosure:** the app ships with seeded sample inventory
> (12 products, 5 invented suppliers, a short movement history) so it can be
> explored immediately. The UI labels this as demo data. No real business,
> client or sales figures are represented. In demo mode data resets whenever
> the server restarts.

## Screenshots

Desktop and mobile screenshots and a demo video are showcased with this project on the portfolio: https://zain-studio-omega.vercel.app/projects

## Features

- **Overview dashboard** — KPI cards (total SKUs, units on hand, inventory
  value at cost and retail, low/out-of-stock counts), a hand-rolled
  stock-by-category bar chart, a reorder watch list, and the recent movement
  feed.
- **Products** — searchable, filterable (category, stock status) catalogue
  table with add / edit / delete, unique-SKU enforcement, unit cost and price,
  stock and reorder levels, and In stock / Low stock / Out of stock badges.
- **Stock movements** — record stock-in and stock-out with a reason; quantity
  adjusts immediately, negative stock is rejected, and every change (including
  manual stock edits and opening stock) lands in the movement ledger.
- **Suppliers** — supplier directory with product counts, units on hand and
  lead times; add new suppliers and assign products to them.
- **CSV export** — download the currently filtered product list as CSV.
- **States** — loading, error (with retry) and empty states throughout;
  inline form validation mirrored by server-side validation.
- **Responsive** — sidebar layout collapses to a top bar on mobile.

## Tech stack

- **Client:** React 18, Vite 6, plain CSS design system (no UI framework)
- **Server:** Node.js 20+, Express 4, Mongoose 8 (optional), CORS, security headers
- **Tests:** Node's built-in test runner (`node:test`)
- Plain JavaScript throughout — no TypeScript.

## Getting started

Prerequisites: Node.js 20 or newer.

```bash
# Install everything (root, server, client)
npm run install:all
# …or individually: npm install && npm --prefix server install && npm --prefix client install

# Terminal 1 — API on http://localhost:4300 (in-memory demo mode)
npm run dev:server

# Terminal 2 — client on http://localhost:5173
npm run dev:client
```

Open http://localhost:5173. The client talks to the API at
`http://localhost:4300` by default in development.

### Scripts

| Command | What it does |
| --- | --- |
| `npm run install:all` | Install server and client dependencies |
| `npm run dev:server` | Run the API with file watching |
| `npm run dev:client` | Run the Vite dev server |
| `npm start` | Run the API (production mode) |
| `npm test` | Run the server test suite |
| `npm run check` | Syntax-check the main server modules |
| `npm run build` | Build the client into `client/dist` |

## Environment variables

Server (`server/.env`, see `server/.env.example`):

| Variable | Default | Purpose |
| --- | --- | --- |
| `PORT` | `4300` | API port |
| `CLIENT_ORIGIN` | `http://localhost:5173` | Comma-separated CORS origins |
| `MONGODB_URI` | _(empty)_ | Set to persist in MongoDB; empty = seeded in-memory demo store |

Client (`client/.env`, see `client/.env.example`):

| Variable | Default | Purpose |
| --- | --- | --- |
| `VITE_API_URL` | `http://localhost:4300` in dev, same-origin in production | API base URL |

No secrets are committed to this repository. Real credentials belong in the
hosting provider's environment settings only.

## API

| Method | Route | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Service health check |
| `GET` | `/api/products?search=&category=&status=` | List/filter products |
| `POST` | `/api/products` | Create a product (201; 409 on duplicate SKU) |
| `GET` | `/api/products/:id` | One product |
| `PATCH` | `/api/products/:id` | Update a product (stock edits are ledgered) |
| `DELETE` | `/api/products/:id` | Delete a product (movement history is kept) |
| `GET` | `/api/movements?productId=&limit=` | Movement ledger, newest first |
| `POST` | `/api/movements` | Record stock-in/out (422 if it would go negative) |
| `GET` | `/api/suppliers` | Suppliers with product counts |
| `POST` | `/api/suppliers` | Create a supplier (409 on duplicate name) |
| `PATCH` | `/api/suppliers/:id` | Update a supplier |
| `DELETE` | `/api/suppliers/:id` | Delete (409 while products are assigned) |
| `GET` | `/api/stats` | KPIs, category breakdown, low-stock list, recent movements |

Validation errors return `400` with a plain-language `error` message;
conflicts `409`, unknown resources `404`, insufficient stock `422`.

## Project structure

```
stockpilot/
├── api/index.js            # Vercel serverless entry (same Express app)
├── client/
│   └── src/
│       ├── components/     # Sidebar, KPI cards, chart, forms, table, modal…
│       ├── views/          # Overview, Products, Movements, Suppliers
│       ├── hooks/          # useStockPilot data hook
│       ├── lib/            # API client, formatting, CSV export
│       └── styles/         # Design system CSS
├── server/
│   ├── src/
│   │   ├── routes/         # products, movements, suppliers
│   │   ├── services/       # StockService business rules
│   │   ├── store/          # MemoryStore, MongoStore, demo seed
│   │   ├── middleware/     # Security headers, error handling
│   │   ├── utils/          # Validation, typed errors
│   │   └── config/         # Environment config
│   └── tests/              # node:test service + API suites
├── docs/                   # Architecture, deployment, screenshots
├── vercel.json
└── CHANGELOG.md
```

## Architecture notes

The service layer (`StockService`) holds every business rule — SKU
uniqueness, negative-stock rejection, ledger entries, stats — and talks to a
small store interface. `MemoryStore` (zero-setup demo) and `MongoStore`
(Mongoose) implement the same interface, so persistence is a configuration
change, not a rewrite. See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) and
[docs/DEPLOYMENT.md](docs/DEPLOYMENT.md).

## Testing

```bash
npm test
```

Covers validation, SKU uniqueness, stock-movement maths, negative-stock
rejection, stats aggregation, supplier counts, and the HTTP layer end to end
(status codes included).

## Licence

Portfolio project by Zain Ul Abidin (Zain.Studio). Sample data is fictional
and labelled as demo data in the UI.
