# StockPilot

**Control Stock. Command Growth.** — Inventory intelligence for modern businesses.

Premium enterprise business management SaaS built from Zain's Ultimate Master
Development & Product Engineering Prompt (2 Jan 2027). Full-stack MERN,
JavaScript ES6+ only.

Live: https://stockpilot-chi-peach.vercel.app (approved deploy 2 Jan 2027)

## Run locally

```bash
npm install
cp .env.example .env   # optional; defaults run with the seeded business store
npm run build
npm start              # http://localhost:4400
npm test               # automated tests
```

## Accounts (password `Stock@1234`)

| Role | Email |
|---|---|
| Super Admin | admin@stockpilot.pk |
| Manager | manager@stockpilot.pk |
| Warehouse | warehouse@stockpilot.pk |
| Sales | sales@stockpilot.pk |
| Accountant | accounts@stockpilot.pk |
| Admin | ops@stockpilot.pk |
| Customer portal | customer@stockpilot.pk |
| Supplier portal | supplier@stockpilot.pk |

Change these passwords before real trading.

## What is inside

- Public SaaS website: home, pricing, features, solutions, integrations, help,
  docs, changelog, contact, privacy, terms, status — with a live dashboard
  preview computed from business records.
- Inventory: 116 products, 18 categories, 30 brands, variants, SKU/barcode/QR,
  stock in/out/adjust/transfer/reserve, ledger, audits, expiry, scanner.
- Purchasing & sales: purchase orders with partial receiving, sales orders,
  sequential invoices, POS with shifts/hold/split payments/offline queue,
  returns with reversals.
- Finance & accounting: payments (cash, bank, card, JazzCash, Easypaisa,
  Raast), receivables/payables, expenses, cash & bank, double-entry journals,
  P&L, balance sheet, trial balance.
- Document Center: 16 document types, template designer, A4/A5/A3/thermal
  print layouts, QR verification, print history.
- Operations: warehouses with racks/shelves/bins, branches, reordering and
  inventory intelligence (ABC, dead stock, forecasting), calendar, tasks,
  Pakistan/world clock and persistent timers.
- Administration: staff & roles with server-enforced permissions, MFA,
  sessions, audit/activity logs, notifications, integrations center, settings,
  guarded backup/restore, customer & supplier portals, AI business assistant
  answering from live records.

## Environment

Set in the hosting environment (never in chat): `MONGODB_URI`, `JWT_SECRET`
(≥32 chars). Optional provider keys: `SMTP_HOST`, `SMTP_USER`, `SMTP_PASS`,
`SMS_PROVIDER_API_KEY`, `WHATSAPP_TOKEN`, `WHATSAPP_PHONE_ID`,
`CLOUDINARY_URL`, `AI_PROVIDER_API_KEY`, `PAYMENT_GATEWAY_KEY`,
`COURIER_API_KEY`. Without `MONGODB_URI` the app runs on its seeded
in-memory business store; data may reset on cold start.

Product photography: licensed Pexels images, category-matched per product,
with source/provenance records in the media library. Remote Pexels URLs are served in deployment; local copies and provenance
records are retained in the project.

See `docs/IMPLEMENTATION_REPORT.md` for the complete/partial/config-required
breakdown and test results.
