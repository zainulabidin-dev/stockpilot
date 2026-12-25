import { STATUS_LABELS } from "./format.js";

function cell(value) {
  const text = String(value ?? "");
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

/** Build a CSV string from product rows (the currently filtered list). */
export function productsToCsv(products) {
  const header = ["Name", "SKU", "Category", "Supplier", "Unit cost", "Unit price", "Stock", "Reorder level", "Status", "Stock value"];
  const rows = products.map((p) => [
    p.name,
    p.sku,
    p.category,
    p.supplierName || "",
    p.unitCost.toFixed(2),
    p.unitPrice.toFixed(2),
    p.stock,
    p.reorderLevel,
    STATUS_LABELS[p.status] || p.status,
    (p.stockValue ?? p.stock * p.unitCost).toFixed(2),
  ]);
  return [header, ...rows].map((row) => row.map(cell).join(",")).join("\n");
}

/** Trigger a browser download of the given products as CSV. */
export function downloadProductsCsv(products) {
  const blob = new Blob([productsToCsv(products)], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `stockpilot-products-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
