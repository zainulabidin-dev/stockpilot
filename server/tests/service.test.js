import test from "node:test";
import assert from "node:assert/strict";
import { StockService } from "../src/services/stockService.js";
import { MemoryStore } from "../src/store/memoryStore.js";

async function freshService() {
  const service = new StockService(new MemoryStore());
  await service.seedIfEmpty();
  return service;
}

const baseProduct = {
  name: "Test widget",
  sku: "TST-WID-01",
  category: "Office",
  unitCost: 2.5,
  unitPrice: 6,
  stock: 20,
  reorderLevel: 5,
};

test("seed loads demo products, suppliers and movements once", async () => {
  const service = await freshService();
  assert.equal((await service.listProducts()).length, 12);
  assert.equal((await service.listSuppliers()).length, 5);
  assert.ok((await service.listMovements()).length >= 7);
  assert.equal(await service.seedIfEmpty(), false);
});

test("product validation rejects bad name, sku, category and numbers", async () => {
  const service = await freshService();
  await assert.rejects(() => service.createProduct({ ...baseProduct, name: "x" }), /name must be/);
  await assert.rejects(() => service.createProduct({ ...baseProduct, sku: "bad sku!" }), /sku must be/);
  await assert.rejects(() => service.createProduct({ ...baseProduct, category: "Nope" }), /category must be one of/);
  await assert.rejects(() => service.createProduct({ ...baseProduct, unitCost: -1 }), /unitCost must be/);
  await assert.rejects(() => service.createProduct({ ...baseProduct, stock: 1.5 }), /stock must be a whole number/);
  await assert.rejects(() => service.createProduct({ ...baseProduct, supplierId: "missing" }), /supplierId does not match/);
});

test("SKU is normalised and must be unique (case-insensitive)", async () => {
  const service = await freshService();
  const created = await service.createProduct({ ...baseProduct, sku: "tst-wid-01" });
  assert.equal(created.sku, "TST-WID-01");
  await assert.rejects(
    () => service.createProduct({ ...baseProduct, name: "Copy", sku: "TST-WID-01" }),
    (err) => err.status === 409 && /already used/.test(err.message)
  );
  // Seeded SKU collision is also rejected.
  await assert.rejects(
    () => service.createProduct({ ...baseProduct, sku: "pkg-box-m25" }),
    (err) => err.status === 409
  );
});

test("status badges derive from stock vs reorder level", async () => {
  const service = await freshService();
  const inStock = await service.createProduct({ ...baseProduct, sku: "TST-IN-01", stock: 20, reorderLevel: 5 });
  const low = await service.createProduct({ ...baseProduct, sku: "TST-LOW-01", stock: 5, reorderLevel: 5 });
  const out = await service.createProduct({ ...baseProduct, sku: "TST-OUT-01", stock: 0, reorderLevel: 5 });
  assert.equal(inStock.status, "in");
  assert.equal(low.status, "low");
  assert.equal(out.status, "out");
  assert.equal(inStock.stockValue, 50);
});

test("stock movements adjust quantity and write ledger entries", async () => {
  const service = await freshService();
  const product = await service.createProduct({ ...baseProduct, stock: 20 });

  const received = await service.recordMovement({ productId: product.id, type: "in", quantity: 15, reason: "Supplier delivery" });
  assert.equal(received.product.stock, 35);
  assert.equal(received.movement.stockAfter, 35);

  const issued = await service.recordMovement({ productId: product.id, type: "out", quantity: 12, reason: "Orders dispatched" });
  assert.equal(issued.product.stock, 23);
  assert.equal(issued.movement.stockAfter, 23);

  const history = await service.listMovements({ productId: product.id });
  // Opening stock + in + out, newest first.
  assert.equal(history.length, 3);
  assert.equal(history[0].reason, "Orders dispatched");
});

test("stock-out larger than stock on hand is rejected and changes nothing", async () => {
  const service = await freshService();
  const product = await service.createProduct({ ...baseProduct, stock: 4 });
  await assert.rejects(
    () => service.recordMovement({ productId: product.id, type: "out", quantity: 5, reason: "Too many" }),
    (err) => err.status === 422 && /Not enough stock/.test(err.message)
  );
  assert.equal((await service.getProduct(product.id)).stock, 4);
});

test("movement validation rejects bad type, quantity, reason and product", async () => {
  const service = await freshService();
  const product = await service.createProduct(baseProduct);
  await assert.rejects(() => service.recordMovement({ productId: product.id, type: "sideways", quantity: 1, reason: "Nope" }), /type must be/);
  await assert.rejects(() => service.recordMovement({ productId: product.id, type: "in", quantity: 0, reason: "Zero" }), /quantity must be/);
  await assert.rejects(() => service.recordMovement({ productId: product.id, type: "in", quantity: 2, reason: "x" }), /reason must be/);
  await assert.rejects(
    () => service.recordMovement({ productId: "missing", type: "in", quantity: 2, reason: "Ghost" }),
    (err) => err.status === 404
  );
});

test("direct stock edit on update is recorded as an adjustment movement", async () => {
  const service = await freshService();
  const product = await service.createProduct({ ...baseProduct, stock: 20 });
  const updated = await service.updateProduct(product.id, { stock: 17 });
  assert.equal(updated.stock, 17);
  const history = await service.listMovements({ productId: product.id });
  assert.equal(history[0].type, "out");
  assert.equal(history[0].quantity, 3);
  assert.match(history[0].reason, /Manual stock adjustment/);
});

test("stats aggregate SKUs, units, value, low stock and categories", async () => {
  const service = new StockService(new MemoryStore());
  await service.createProduct({ ...baseProduct, sku: "STA-A-01", category: "Office", stock: 10, unitCost: 2, reorderLevel: 3 });
  await service.createProduct({ ...baseProduct, sku: "STA-B-01", category: "Office", stock: 2, unitCost: 5, reorderLevel: 3 });
  await service.createProduct({ ...baseProduct, sku: "STA-C-01", category: "Beauty", stock: 0, unitCost: 9, reorderLevel: 3 });

  const stats = await service.stats();
  assert.equal(stats.totalSkus, 3);
  assert.equal(stats.unitsOnHand, 12);
  assert.equal(stats.inventoryValue, 30); // 10*2 + 2*5 + 0*9
  assert.equal(stats.lowStockCount, 1);
  assert.equal(stats.outOfStockCount, 1);
  assert.equal(stats.lowStockProducts.length, 2);
  const office = stats.categoryBreakdown.find((row) => row.category === "Office");
  assert.deepEqual(office, { category: "Office", products: 2, units: 12, value: 30 });
  assert.ok(stats.recentMovements.length >= 2);
});

test("suppliers carry product counts and duplicate names are rejected", async () => {
  const service = await freshService();
  const suppliers = await service.listSuppliers();
  const northline = suppliers.find((s) => s.name.startsWith("Northline"));
  assert.equal(northline.productCount, 3);
  assert.ok(northline.unitsOnHand > 0);

  await assert.rejects(
    () => service.createSupplier({ name: northline.name }),
    (err) => err.status === 409
  );
  await assert.rejects(() => service.createSupplier({ name: "New Co", contactEmail: "not-an-email" }), /contactEmail/);

  const created = await service.createSupplier({ name: "Fresh Supply Ltd", contactEmail: "hi@fresh.example", leadTimeDays: 6 });
  assert.equal(created.productCount, 0);
});

test("deleting a product keeps its movement history; supplier with products cannot be deleted", async () => {
  const service = await freshService();
  const [first] = await service.listProducts();
  await service.deleteProduct(first.id);
  await assert.rejects(() => service.getProduct(first.id), (err) => err.status === 404);

  const suppliers = await service.listSuppliers();
  const withProducts = suppliers.find((s) => s.productCount > 0);
  await assert.rejects(() => service.deleteSupplier(withProducts.id), (err) => err.status === 409);
});

test("product search and filters work", async () => {
  const service = await freshService();
  assert.ok((await service.listProducts({ search: "usb-c" })).length >= 2);
  assert.ok((await service.listProducts({ category: "Packaging" })).every((p) => p.category === "Packaging"));
  assert.ok((await service.listProducts({ status: "out" })).every((p) => p.status === "out"));
});
