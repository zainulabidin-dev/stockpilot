// In-memory repository. Default zero-setup demo mode; data resets on restart.
// Implements the same interface as MongoStore so the service layer does not
// care which one is active.
export class MemoryStore {
  constructor() {
    this.products = new Map();
    this.suppliers = new Map();
    this.movements = new Map();
  }

  async listProducts() { return [...this.products.values()].map((p) => structuredClone(p)); }
  async getProduct(id) { const p = this.products.get(id); return p ? structuredClone(p) : null; }
  async createProduct(product) { this.products.set(product.id, structuredClone(product)); return structuredClone(product); }
  async updateProduct(id, patch) {
    const existing = this.products.get(id);
    if (!existing) return null;
    const updated = { ...existing, ...patch, id };
    this.products.set(id, structuredClone(updated));
    return structuredClone(updated);
  }
  async deleteProduct(id) { return this.products.delete(id); }

  async listSuppliers() { return [...this.suppliers.values()].map((s) => structuredClone(s)); }
  async getSupplier(id) { const s = this.suppliers.get(id); return s ? structuredClone(s) : null; }
  async createSupplier(supplier) { this.suppliers.set(supplier.id, structuredClone(supplier)); return structuredClone(supplier); }
  async updateSupplier(id, patch) {
    const existing = this.suppliers.get(id);
    if (!existing) return null;
    const updated = { ...existing, ...patch, id };
    this.suppliers.set(id, structuredClone(updated));
    return structuredClone(updated);
  }
  async deleteSupplier(id) { return this.suppliers.delete(id); }

  async listMovements() { return [...this.movements.values()].map((m) => structuredClone(m)); }
  async createMovement(movement) { this.movements.set(movement.id, structuredClone(movement)); return structuredClone(movement); }
}
