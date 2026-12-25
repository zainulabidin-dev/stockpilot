# Changelog

All notable changes to StockPilot are recorded here.

## [1.0.0] — 2026-12-25

First complete release.

### Added
- Overview dashboard: KPI cards (SKUs, units on hand, inventory value,
  low/out-of-stock counts), stock-by-category bar chart, reorder watch list,
  recent movement feed.
- Product catalogue: search, category/status filters, add/edit/delete with
  validation and unique-SKU enforcement, stock status badges, CSV export of
  the filtered list.
- Stock movement ledger: stock-in/stock-out with reasons, negative-stock
  rejection, opening-stock and manual-adjustment entries.
- Supplier directory with product counts, units on hand and lead times.
- REST API (`/api/products`, `/api/movements`, `/api/suppliers`,
  `/api/stats`, `/api/health`) with typed errors and proper status codes,
  security headers and restricted CORS.
- Dual persistence: seeded in-memory demo store by default, MongoDB via
  Mongoose when `MONGODB_URI` is set.
- Loading, error and empty states; responsive layout down to small phones.
- Server test suite (validation, SKU uniqueness, movement maths, stats,
  HTTP end-to-end) using Node's built-in test runner.
- README, architecture and deployment docs.
