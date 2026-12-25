import { config } from "./config/env.js";
import { createApp } from "./app.js";
import { StockService } from "./services/stockService.js";
import { MemoryStore } from "./store/memoryStore.js";
import { MongoStore } from "./store/mongoStore.js";

async function main() {
  let store;
  if (config.mongoUri) {
    store = new MongoStore(config.mongoUri);
    await store.connect();
    console.log("StockPilot: MongoDB persistence enabled.");
  } else {
    store = new MemoryStore();
    console.log("StockPilot: in-memory demo mode (set MONGODB_URI to persist).");
  }
  const service = new StockService(store);
  await service.seedIfEmpty();
  const app = createApp(service);
  app.listen(config.port, () => console.log(`StockPilot API listening on http://localhost:${config.port}`));
}

main().catch((err) => {
  console.error("StockPilot server failed to start:", err.message);
  process.exit(1);
});
