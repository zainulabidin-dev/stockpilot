// Demo seed data. This is sample inventory for demonstration only — it is
// labelled as demo data in the UI and README, and it re-seeds whenever the
// in-memory store starts empty. Supplier names are invented for the demo.

function daysAgo(days, hour = 10) {
  const date = new Date();
  date.setDate(date.getDate() - days);
  date.setHours(hour, 15, 0, 0);
  return date.toISOString();
}

export function seedData() {
  const suppliers = [
    { id: "sup-northline", name: "Northline Packaging Co. (demo)", contactEmail: "orders@northline.example", phone: "", leadTimeDays: 5, createdAt: daysAgo(60), updatedAt: daysAgo(60) },
    { id: "sup-voltedge", name: "VoltEdge Electronics (demo)", contactEmail: "sales@voltedge.example", phone: "", leadTimeDays: 9, createdAt: daysAgo(58), updatedAt: daysAgo(58) },
    { id: "sup-casa", name: "Casa Living Wholesale (demo)", contactEmail: "hello@casa-living.example", phone: "", leadTimeDays: 12, createdAt: daysAgo(55), updatedAt: daysAgo(55) },
    { id: "sup-thread", name: "Thread & Loom Apparel (demo)", contactEmail: "trade@threadloom.example", phone: "", leadTimeDays: 14, createdAt: daysAgo(52), updatedAt: daysAgo(52) },
    { id: "sup-desk", name: "DeskWorks Office Supply (demo)", contactEmail: "supply@deskworks.example", phone: "", leadTimeDays: 4, createdAt: daysAgo(50), updatedAt: daysAgo(50) },
  ];

  const products = [
    { id: "prd-kraft-box", name: "Kraft shipping box — medium (pack of 25)", sku: "PKG-BOX-M25", category: "Packaging", supplierId: "sup-northline", unitCost: 6.4, unitPrice: 11.99, stock: 148, reorderLevel: 40 },
    { id: "prd-mailer", name: "Recycled padded mailer — A4 (pack of 50)", sku: "PKG-MAIL-A4", category: "Packaging", supplierId: "sup-northline", unitCost: 9.8, unitPrice: 16.5, stock: 32, reorderLevel: 40 },
    { id: "prd-tape", name: "Paper packing tape — 50 m roll", sku: "PKG-TAPE-50", category: "Packaging", supplierId: "sup-northline", unitCost: 1.9, unitPrice: 4.25, stock: 210, reorderLevel: 60 },
    { id: "prd-usbc", name: "USB-C charging cable — braided, 1 m", sku: "ELC-USBC-1M", category: "Electronics", supplierId: "sup-voltedge", unitCost: 3.6, unitPrice: 9.99, stock: 86, reorderLevel: 30 },
    { id: "prd-charger", name: "20 W USB-C wall charger", sku: "ELC-CHG-20W", category: "Electronics", supplierId: "sup-voltedge", unitCost: 7.25, unitPrice: 16.99, stock: 9, reorderLevel: 20 },
    { id: "prd-earbuds", name: "Wireless earbuds with charging case", sku: "ELC-EARB-01", category: "Electronics", supplierId: "sup-voltedge", unitCost: 14.5, unitPrice: 34.99, stock: 0, reorderLevel: 15 },
    { id: "prd-tee", name: "Plain cotton tee — white, size M", sku: "APP-TEE-WM", category: "Apparel", supplierId: "sup-thread", unitCost: 4.2, unitPrice: 12.0, stock: 124, reorderLevel: 50 },
    { id: "prd-hoodie", name: "Fleece hoodie — charcoal, size L", sku: "APP-HOOD-CL", category: "Apparel", supplierId: "sup-thread", unitCost: 11.75, unitPrice: 29.5, stock: 18, reorderLevel: 25 },
    { id: "prd-mug", name: "Stoneware mug — speckled cream, 350 ml", sku: "HOM-MUG-350", category: "Home & Kitchen", supplierId: "sup-casa", unitCost: 3.1, unitPrice: 9.5, stock: 64, reorderLevel: 24 },
    { id: "prd-candle", name: "Soy candle — cedar & amber, 220 g", sku: "HOM-CND-220", category: "Home & Kitchen", supplierId: "sup-casa", unitCost: 5.6, unitPrice: 15.0, stock: 41, reorderLevel: 20 },
    { id: "prd-notebook", name: "A5 dotted notebook — linen cover", sku: "OFF-NB-A5D", category: "Office", supplierId: "sup-desk", unitCost: 2.85, unitPrice: 8.25, stock: 97, reorderLevel: 36 },
    { id: "prd-pens", name: "Gel pen set — black, pack of 6", sku: "OFF-PEN-6BK", category: "Office", supplierId: "sup-desk", unitCost: 2.4, unitPrice: 6.75, stock: 12, reorderLevel: 30 },
  ].map((p, index) => ({ ...p, createdAt: daysAgo(45 - index * 2), updatedAt: daysAgo(2) }));

  const movements = [
    { id: "mov-001", productId: "prd-kraft-box", productName: products[0].name, sku: products[0].sku, type: "in", quantity: 80, reason: "Supplier delivery — purchase order PO-1042 (demo)", stockAfter: 188, createdAt: daysAgo(6, 9) },
    { id: "mov-002", productId: "prd-usbc", productName: products[3].name, sku: products[3].sku, type: "out", quantity: 24, reason: "Online orders dispatched (demo)", stockAfter: 86, createdAt: daysAgo(5, 14) },
    { id: "mov-003", productId: "prd-earbuds", productName: products[5].name, sku: products[5].sku, type: "out", quantity: 15, reason: "Online orders dispatched (demo)", stockAfter: 0, createdAt: daysAgo(4, 11) },
    { id: "mov-004", productId: "prd-mug", productName: products[8].name, sku: products[8].sku, type: "in", quantity: 48, reason: "Supplier delivery — purchase order PO-1051 (demo)", stockAfter: 92, createdAt: daysAgo(3, 10) },
    { id: "mov-005", productId: "prd-kraft-box", productName: products[0].name, sku: products[0].sku, type: "out", quantity: 40, reason: "Packing station restock (demo)", stockAfter: 148, createdAt: daysAgo(2, 13) },
    { id: "mov-006", productId: "prd-charger", productName: products[4].name, sku: products[4].sku, type: "out", quantity: 11, reason: "Online orders dispatched (demo)", stockAfter: 9, createdAt: daysAgo(1, 16) },
    { id: "mov-007", productId: "prd-mug", productName: products[8].name, sku: products[8].sku, type: "out", quantity: 28, reason: "Wholesale order fulfilled (demo)", stockAfter: 64, createdAt: daysAgo(0, 9) },
  ];

  return { suppliers, products, movements };
}
