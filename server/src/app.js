import express from "express";
import cors from "cors";
import { config } from "./config/env.js";
import { productsRouter } from "./routes/products.js";
import { movementsRouter } from "./routes/movements.js";
import { suppliersRouter } from "./routes/suppliers.js";
import { securityHeaders } from "./middleware/security.js";
import { errorHandler, notFound } from "./middleware/errors.js";

export function createApp(service) {
  const app = express();
  app.disable("x-powered-by");
  app.use(securityHeaders);
  app.use(cors({ origin: config.clientOrigins }));
  app.use(express.json({ limit: "100kb" }));

  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", service: "stockpilot-api", time: new Date().toISOString() });
  });
  app.use("/api/products", productsRouter(service));
  app.use("/api/movements", movementsRouter(service));
  app.use("/api/suppliers", suppliersRouter(service));
  app.get("/api/stats", async (req, res, next) => {
    try { res.json({ stats: await service.stats() }); } catch (err) { next(err); }
  });

  app.use(notFound);
  app.use(errorHandler);
  return app;
}
