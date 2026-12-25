import test, { before, after } from "node:test";
import assert from "node:assert/strict";
import { createApp } from "../src/app.js";
import { StockService } from "../src/services/stockService.js";
import { MemoryStore } from "../src/store/memoryStore.js";

let server;
let base;

before(async () => {
  const service = new StockService(new MemoryStore());
  await service.seedIfEmpty();
  server = createApp(service).listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  base = `http://127.0.0.1:${server.address().port}`;
});

after(() => server.close());

async function call(path, options = {}) {
  const res = await fetch(`${base}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  return { status: res.status, headers: res.headers, body: await res.json().catch(() => ({})) };
}

test("health, products, suppliers, movements and stats respond", async () => {
  const health = await call("/api/health");
  assert.equal(health.status, 200);
  assert.equal(health.body.service, "stockpilot-api");
  assert.equal(health.headers.get("x-content-type-options"), "nosniff");

  const products = await call("/api/products");
  assert.equal(products.status, 200);
  assert.equal(products.body.products.length, 12);
  assert.ok(products.body.products[0].status);

  const suppliers = await call("/api/suppliers");
  assert.equal(suppliers.body.suppliers.length, 5);
  assert.ok("productCount" in suppliers.body.suppliers[0]);

  const movements = await call("/api/movements");
  assert.ok(movements.body.movements.length >= 7);

  const stats = await call("/api/stats");
  assert.equal(stats.body.stats.totalSkus, 12);
  assert.ok(stats.body.stats.unitsOnHand > 0);
  assert.ok(Array.isArray(stats.body.stats.categoryBreakdown));
});

test("full product + movement flow over HTTP with proper status codes", async () => {
  const created = await call("/api/products", {
    method: "POST",
    body: JSON.stringify({ name: "HTTP widget", sku: "HTTP-WID-01", category: "Office", unitCost: 1.5, unitPrice: 4, stock: 10, reorderLevel: 2 }),
  });
  assert.equal(created.status, 201);
  const id = created.body.product.id;

  const duplicate = await call("/api/products", {
    method: "POST",
    body: JSON.stringify({ name: "Dupe", sku: "http-wid-01", category: "Office", unitCost: 1, unitPrice: 2, stock: 1, reorderLevel: 1 }),
  });
  assert.equal(duplicate.status, 409);

  const invalid = await call("/api/products", {
    method: "POST",
    body: JSON.stringify({ name: "x", sku: "bad sku" }),
  });
  assert.equal(invalid.status, 400);

  const movement = await call("/api/movements", {
    method: "POST",
    body: JSON.stringify({ productId: id, type: "out", quantity: 4, reason: "Test dispatch" }),
  });
  assert.equal(movement.status, 201);
  assert.equal(movement.body.product.stock, 6);

  const tooMany = await call("/api/movements", {
    method: "POST",
    body: JSON.stringify({ productId: id, type: "out", quantity: 99, reason: "Too many" }),
  });
  assert.equal(tooMany.status, 422);

  const patched = await call(`/api/products/${id}`, {
    method: "PATCH",
    body: JSON.stringify({ unitPrice: 4.5 }),
  });
  assert.equal(patched.status, 200);
  assert.equal(patched.body.product.unitPrice, 4.5);

  const removed = await call(`/api/products/${id}`, { method: "DELETE" });
  assert.equal(removed.status, 200);

  const gone = await call(`/api/products/${id}`);
  assert.equal(gone.status, 404);
});

test("unknown routes return JSON 404", async () => {
  const res = await call("/api/nope");
  assert.equal(res.status, 404);
  assert.match(res.body.error, /Route not found/);
});
