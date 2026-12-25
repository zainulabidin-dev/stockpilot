// Vercel serverless entry point. The same Express app used by the local
// server (server/src/index.js) runs here as a single function; the React
// client build is served as static files from the same deployment, so the
// browser talks to /api on the same origin.
//
// Without MONGODB_URI the app uses the seeded in-memory demo store:
// demo inventory re-seeds on every cold start and changes may reset between
// invocations. Set MONGODB_URI in Vercel project settings to persist.
import { config } from "../server/src/config/env.js";
import { createApp } from "../server/src/app.js";
import { StockService } from "../server/src/services/stockService.js";
import { MemoryStore } from "../server/src/store/memoryStore.js";
import { MongoStore } from "../server/src/store/mongoStore.js";

let appPromise;

function getApp() {
  if (!appPromise) {
    appPromise = (async () => {
      let store;
      if (config.mongoUri) {
        store = new MongoStore(config.mongoUri);
        await store.connect();
      } else {
        store = new MemoryStore();
      }
      const service = new StockService(store);
      await service.seedIfEmpty();
      return createApp(service);
    })();
  }
  return appPromise;
}

export default async function handler(req, res) {
  const app = await getApp();
  return app(req, res);
}
