# StockPilot — Deployment

StockPilot is set up for a single-service Vercel deployment: the React
client builds to static files and the Express API runs as one serverless
function (`api/index.js`), with rewrites in `vercel.json` sending `/api/*`
to the function and everything else to the SPA.

## Deploy on Vercel

1. Import the repository into Vercel. No framework preset is needed —
   `vercel.json` already defines the install command, build command and
   output directory (`client/dist`).
2. (Optional, for persistence) Add a `MONGODB_URI` environment variable in
   the Vercel project settings, pointing at a MongoDB Atlas cluster. Allow
   network access from Vercel (`0.0.0.0/0` for serverless, with a strong
   database password).
3. Deploy. Verify:
   - `GET /api/health` returns `{ "status": "ok", "service": "stockpilot-api" }`
   - The overview loads with KPI cards and the category chart
   - Adding a product and recording a movement updates the numbers

### Demo mode vs persistent mode

Without `MONGODB_URI` the API uses the seeded in-memory store. On
serverless hosting that means demo inventory re-seeds on cold starts and
changes may reset between invocations — fine for a portfolio demo, and the
UI labels the data as demo. Set `MONGODB_URI` for real persistence; the
demo seed only runs when the products collection is empty.

## Run anywhere else (Node host)

```bash
npm install
npm --prefix server install
npm --prefix client install
npm run build                 # client → client/dist
PORT=4300 MONGODB_URI=... npm start   # API only
```

Serve `client/dist` from any static host and point the client at the API by
building with `VITE_API_URL=https://your-api.example`. Add the client's
origin to the server's `CLIENT_ORIGIN` (comma-separated for several).

## Environment variables

See the table in the README. Never commit real values — `.env` is
git-ignored; use the host's environment settings.

## Pre-deploy checklist

- [ ] `npm test` passes
- [ ] `npm run build` succeeds
- [ ] No secrets in the diff (`grep -ri "mongodb+srv" .` outside docs)
- [ ] `MONGODB_URI` set in the host if persistence is wanted
- [ ] Live check: health endpoint, overview, one create + one movement
