import mongoose from "mongoose";

// MongoDB persistence via Mongoose. Enabled only when MONGODB_URI is set;
// otherwise the app runs on the seeded in-memory demo store. Documents keep
// the same plain-object shape the service layer uses with MemoryStore
// (string `id`, ISO timestamps), so both stores are interchangeable.

const productSchema = new mongoose.Schema(
  {
    _id: { type: String, required: true },
    name: { type: String, required: true, trim: true },
    sku: { type: String, required: true, uppercase: true, index: true },
    category: { type: String, required: true },
    supplierId: { type: String, default: null },
    unitCost: { type: Number, required: true, min: 0 },
    unitPrice: { type: Number, required: true, min: 0 },
    stock: { type: Number, required: true, min: 0 },
    reorderLevel: { type: Number, required: true, min: 0 },
    createdAt: { type: String, required: true },
    updatedAt: { type: String, required: true },
  },
  { versionKey: false }
);

const supplierSchema = new mongoose.Schema(
  {
    _id: { type: String, required: true },
    name: { type: String, required: true, trim: true },
    contactEmail: { type: String, default: "" },
    phone: { type: String, default: "" },
    leadTimeDays: { type: Number, default: 7, min: 0 },
    createdAt: { type: String, required: true },
    updatedAt: { type: String, required: true },
  },
  { versionKey: false }
);

const movementSchema = new mongoose.Schema(
  {
    _id: { type: String, required: true },
    productId: { type: String, required: true, index: true },
    productName: { type: String, required: true },
    sku: { type: String, required: true },
    type: { type: String, enum: ["in", "out"], required: true },
    quantity: { type: Number, required: true, min: 1 },
    reason: { type: String, required: true },
    stockAfter: { type: Number, required: true, min: 0 },
    createdAt: { type: String, required: true },
  },
  { versionKey: false }
);

function toPlain(doc) {
  if (!doc) return null;
  const { _id, ...rest } = doc.toObject ? doc.toObject() : doc;
  return { id: _id, ...rest };
}

export class MongoStore {
  constructor(uri) {
    this.uri = uri;
    this.Product = mongoose.models.StockPilotProduct || mongoose.model("StockPilotProduct", productSchema);
    this.Supplier = mongoose.models.StockPilotSupplier || mongoose.model("StockPilotSupplier", supplierSchema);
    this.Movement = mongoose.models.StockPilotMovement || mongoose.model("StockPilotMovement", movementSchema);
  }

  async connect() {
    if (mongoose.connection.readyState === 0) {
      await mongoose.connect(this.uri, { serverSelectionTimeoutMS: 8000 });
    }
  }

  async listProducts() { return (await this.Product.find().lean()).map(toPlain); }
  async getProduct(id) { return toPlain(await this.Product.findById(id).lean()); }
  async createProduct(product) {
    const { id, ...rest } = product;
    return toPlain(await this.Product.create({ _id: id, ...rest }));
  }
  async updateProduct(id, patch) {
    return toPlain(await this.Product.findByIdAndUpdate(id, patch, { new: true }).lean());
  }
  async deleteProduct(id) { return Boolean(await this.Product.findByIdAndDelete(id)); }

  async listSuppliers() { return (await this.Supplier.find().lean()).map(toPlain); }
  async getSupplier(id) { return toPlain(await this.Supplier.findById(id).lean()); }
  async createSupplier(supplier) {
    const { id, ...rest } = supplier;
    return toPlain(await this.Supplier.create({ _id: id, ...rest }));
  }
  async updateSupplier(id, patch) {
    return toPlain(await this.Supplier.findByIdAndUpdate(id, patch, { new: true }).lean());
  }
  async deleteSupplier(id) { return Boolean(await this.Supplier.findByIdAndDelete(id)); }

  async listMovements() { return (await this.Movement.find().lean()).map(toPlain); }
  async createMovement(movement) {
    const { id, ...rest } = movement;
    return toPlain(await this.Movement.create({ _id: id, ...rest }));
  }
}
