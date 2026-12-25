import { randomUUID } from "node:crypto";
import { seedData } from "../store/seed.js";
import { ConflictError, HttpError, NotFoundError } from "../utils/errors.js";
import {
  stockStatus,
  validateMovementInput,
  validateProductInput,
  validateSupplierInput,
} from "../utils/validation.js";

const round2 = (n) => Math.round(n * 100) / 100;
const now = () => new Date().toISOString();

function decorateProduct(product, supplierNameById = new Map()) {
  return {
    ...product,
    supplierName: product.supplierId ? supplierNameById.get(product.supplierId) || null : null,
    status: stockStatus(product),
    stockValue: round2(product.stock * product.unitCost),
  };
}

export class StockService {
  constructor(store) {
    this.store = store;
    this.lastMovementMs = 0;
  }

  // Ledger entries must sort newest-first even when several land in the
  // same millisecond, so movement timestamps are kept strictly increasing.
  #movementTimestamp() {
    const ms = Math.max(Date.now(), this.lastMovementMs + 1);
    this.lastMovementMs = ms;
    return new Date(ms).toISOString();
  }

  async seedIfEmpty() {
    const existing = await this.store.listProducts();
    if (existing.length > 0) return false;
    const { suppliers, products, movements } = seedData();
    for (const supplier of suppliers) await this.store.createSupplier(supplier);
    for (const product of products) await this.store.createProduct(product);
    for (const movement of movements) await this.store.createMovement(movement);
    return true;
  }

  async #supplierNames() {
    const suppliers = await this.store.listSuppliers();
    return new Map(suppliers.map((s) => [s.id, s.name]));
  }

  async #assertSupplierExists(supplierId) {
    if (!supplierId) return;
    const supplier = await this.store.getSupplier(supplierId);
    if (!supplier) throw new HttpError(400, "supplierId does not match an existing supplier.");
  }

  // ---- Products -----------------------------------------------------------

  async listProducts({ search = "", category = "", status = "" } = {}) {
    const [products, names] = await Promise.all([this.store.listProducts(), this.#supplierNames()]);
    const term = String(search).trim().toLowerCase();
    return products
      .map((p) => decorateProduct(p, names))
      .filter((p) => {
        if (category && p.category !== category) return false;
        if (status && p.status !== status) return false;
        if (term && !`${p.name} ${p.sku} ${p.category} ${p.supplierName || ""}`.toLowerCase().includes(term)) return false;
        return true;
      })
      .sort((a, b) => a.name.localeCompare(b.name));
  }

  async getProduct(id) {
    const product = await this.store.getProduct(id);
    if (!product) throw new NotFoundError("Product not found.");
    return decorateProduct(product, await this.#supplierNames());
  }

  async createProduct(input) {
    const data = validateProductInput(input);
    await this.#assertSupplierExists(data.supplierId);
    const products = await this.store.listProducts();
    if (products.some((p) => p.sku.toUpperCase() === data.sku)) {
      throw new ConflictError(`SKU ${data.sku} is already used by another product.`);
    }
    const timestamp = now();
    const created = await this.store.createProduct({ id: randomUUID(), ...data, createdAt: timestamp, updatedAt: timestamp });
    if (created.stock > 0) {
      await this.store.createMovement({
        id: randomUUID(),
        productId: created.id,
        productName: created.name,
        sku: created.sku,
        type: "in",
        quantity: created.stock,
        reason: "Opening stock when product was added",
        stockAfter: created.stock,
        createdAt: this.#movementTimestamp(),
      });
    }
    return decorateProduct(created, await this.#supplierNames());
  }

  async updateProduct(id, input) {
    const existing = await this.store.getProduct(id);
    if (!existing) throw new NotFoundError("Product not found.");
    const patch = validateProductInput(input, { partial: true });
    if (patch.supplierId !== undefined) await this.#assertSupplierExists(patch.supplierId);
    if (patch.sku && patch.sku !== existing.sku.toUpperCase()) {
      const products = await this.store.listProducts();
      if (products.some((p) => p.id !== id && p.sku.toUpperCase() === patch.sku)) {
        throw new ConflictError(`SKU ${patch.sku} is already used by another product.`);
      }
    }
    const updated = await this.store.updateProduct(id, { ...patch, updatedAt: now() });

    // A direct stock edit is still a stock change, so it goes in the ledger.
    if (patch.stock !== undefined && patch.stock !== existing.stock) {
      const delta = patch.stock - existing.stock;
      await this.store.createMovement({
        id: randomUUID(),
        productId: id,
        productName: updated.name,
        sku: updated.sku,
        type: delta > 0 ? "in" : "out",
        quantity: Math.abs(delta),
        reason: "Manual stock adjustment (product edit)",
        stockAfter: updated.stock,
        createdAt: this.#movementTimestamp(),
      });
    }
    return decorateProduct(updated, await this.#supplierNames());
  }

  async deleteProduct(id) {
    const deleted = await this.store.deleteProduct(id);
    if (!deleted) throw new NotFoundError("Product not found.");
    // Movement history is kept: each entry snapshots the product name and SKU.
    return { id, deleted: true };
  }

  // ---- Movements ----------------------------------------------------------

  async listMovements({ productId = "", limit = 100 } = {}) {
    const movements = await this.store.listMovements();
    const capped = Math.min(Math.max(Number(limit) || 100, 1), 500);
    return movements
      .filter((m) => !productId || m.productId === productId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .slice(0, capped);
  }

  async recordMovement(input) {
    const data = validateMovementInput(input);
    const product = await this.store.getProduct(data.productId);
    if (!product) throw new NotFoundError("Product not found.");

    const nextStock = data.type === "in" ? product.stock + data.quantity : product.stock - data.quantity;
    if (nextStock < 0) {
      throw new HttpError(
        422,
        `Not enough stock: ${product.sku} has ${product.stock} unit(s) on hand, so ${data.quantity} cannot be issued.`
      );
    }

    const updated = await this.store.updateProduct(product.id, { stock: nextStock, updatedAt: now() });
    const movement = await this.store.createMovement({
      id: randomUUID(),
      productId: product.id,
      productName: updated.name,
      sku: updated.sku,
      type: data.type,
      quantity: data.quantity,
      reason: data.reason,
      stockAfter: nextStock,
      createdAt: this.#movementTimestamp(),
    });
    return { movement, product: decorateProduct(updated, await this.#supplierNames()) };
  }

  // ---- Suppliers ----------------------------------------------------------

  async listSuppliers() {
    const [suppliers, products] = await Promise.all([this.store.listSuppliers(), this.store.listProducts()]);
    return suppliers
      .map((supplier) => {
        const own = products.filter((p) => p.supplierId === supplier.id);
        return {
          ...supplier,
          productCount: own.length,
          unitsOnHand: own.reduce((sum, p) => sum + p.stock, 0),
        };
      })
      .sort((a, b) => a.name.localeCompare(b.name));
  }

  async createSupplier(input) {
    const data = validateSupplierInput(input);
    const suppliers = await this.store.listSuppliers();
    if (suppliers.some((s) => s.name.toLowerCase() === data.name.toLowerCase())) {
      throw new ConflictError(`A supplier named "${data.name}" already exists.`);
    }
    const timestamp = now();
    const created = await this.store.createSupplier({ id: randomUUID(), ...data, createdAt: timestamp, updatedAt: timestamp });
    return { ...created, productCount: 0, unitsOnHand: 0 };
  }

  async updateSupplier(id, input) {
    const existing = await this.store.getSupplier(id);
    if (!existing) throw new NotFoundError("Supplier not found.");
    const patch = validateSupplierInput(input, { partial: true });
    if (patch.name && patch.name.toLowerCase() !== existing.name.toLowerCase()) {
      const suppliers = await this.store.listSuppliers();
      if (suppliers.some((s) => s.id !== id && s.name.toLowerCase() === patch.name.toLowerCase())) {
        throw new ConflictError(`A supplier named "${patch.name}" already exists.`);
      }
    }
    return this.store.updateSupplier(id, { ...patch, updatedAt: now() });
  }

  async deleteSupplier(id) {
    const products = await this.store.listProducts();
    if (products.some((p) => p.supplierId === id)) {
      throw new ConflictError("This supplier still has products assigned. Reassign them before deleting.");
    }
    const deleted = await this.store.deleteSupplier(id);
    if (!deleted) throw new NotFoundError("Supplier not found.");
    return { id, deleted: true };
  }

  // ---- Stats --------------------------------------------------------------

  async stats() {
    const [products, movements] = await Promise.all([this.listProducts(), this.listMovements({ limit: 8 })]);

    const byCategory = new Map();
    for (const product of products) {
      const row = byCategory.get(product.category) || { category: product.category, products: 0, units: 0, value: 0 };
      row.products += 1;
      row.units += product.stock;
      row.value = round2(row.value + product.stockValue);
      byCategory.set(product.category, row);
    }

    const lowStock = products
      .filter((p) => p.status !== "in")
      .sort((a, b) => a.stock - b.stock || a.name.localeCompare(b.name));

    return {
      totalSkus: products.length,
      unitsOnHand: products.reduce((sum, p) => sum + p.stock, 0),
      inventoryValue: round2(products.reduce((sum, p) => sum + p.stockValue, 0)),
      retailValue: round2(products.reduce((sum, p) => sum + p.stock * p.unitPrice, 0)),
      lowStockCount: products.filter((p) => p.status === "low").length,
      outOfStockCount: products.filter((p) => p.status === "out").length,
      categoryBreakdown: [...byCategory.values()].sort((a, b) => b.units - a.units),
      lowStockProducts: lowStock,
      recentMovements: movements,
    };
  }
}
