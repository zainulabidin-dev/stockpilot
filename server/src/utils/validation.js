import { ValidationError } from "./errors.js";

export const CATEGORIES = [
  "Packaging",
  "Electronics",
  "Apparel",
  "Home & Kitchen",
  "Beauty",
  "Office",
  "Other",
];

export const MOVEMENT_TYPES = ["in", "out"];

const SKU_PATTERN = /^[A-Z0-9][A-Z0-9-]{2,23}$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function cleanString(value, field, { min = 1, max = 80 } = {}) {
  if (typeof value !== "string" || value.trim().length < min || value.trim().length > max) {
    throw new ValidationError(`${field} must be ${min}-${max} characters.`);
  }
  return value.trim();
}

function money(value, field) {
  const amount = Number(value);
  if (!Number.isFinite(amount) || amount < 0 || amount > 1_000_000) {
    throw new ValidationError(`${field} must be a number between 0 and 1,000,000.`);
  }
  return Math.round(amount * 100) / 100;
}

function wholeNumber(value, field, { min = 0, max = 1_000_000 } = {}) {
  const amount = Number(value);
  if (!Number.isInteger(amount) || amount < min || amount > max) {
    throw new ValidationError(`${field} must be a whole number between ${min} and ${max}.`);
  }
  return amount;
}

export function normalizeSku(value) {
  if (typeof value !== "string") {
    throw new ValidationError("sku is required (3-24 letters, numbers or hyphens).");
  }
  const sku = value.trim().toUpperCase();
  if (!SKU_PATTERN.test(sku)) {
    throw new ValidationError("sku must be 3-24 characters: letters, numbers or hyphens, starting with a letter or number.");
  }
  return sku;
}

export function validateProductInput(input = {}, { partial = false } = {}) {
  const out = {};
  const has = (key) => input[key] !== undefined;

  if (!partial || has("name")) out.name = cleanString(input.name, "name", { min: 2, max: 80 });
  if (!partial || has("sku")) out.sku = normalizeSku(input.sku);
  if (!partial || has("category")) {
    const category = input.category ?? "Other";
    if (!CATEGORIES.includes(category)) {
      throw new ValidationError(`category must be one of: ${CATEGORIES.join(", ")}.`);
    }
    out.category = category;
  }
  if (has("supplierId")) {
    out.supplierId = input.supplierId ? String(input.supplierId) : null;
  } else if (!partial) {
    out.supplierId = null;
  }
  if (!partial || has("unitCost")) out.unitCost = money(input.unitCost ?? 0, "unitCost");
  if (!partial || has("unitPrice")) out.unitPrice = money(input.unitPrice ?? 0, "unitPrice");
  if (!partial || has("stock")) out.stock = wholeNumber(input.stock ?? 0, "stock");
  if (!partial || has("reorderLevel")) out.reorderLevel = wholeNumber(input.reorderLevel ?? 5, "reorderLevel");
  return out;
}

export function validateSupplierInput(input = {}, { partial = false } = {}) {
  const out = {};
  const has = (key) => input[key] !== undefined;

  if (!partial || has("name")) out.name = cleanString(input.name, "name", { min: 2, max: 80 });
  if (has("contactEmail")) {
    const email = typeof input.contactEmail === "string" ? input.contactEmail.trim() : "";
    if (email && !EMAIL_PATTERN.test(email)) {
      throw new ValidationError("contactEmail must be a valid email address.");
    }
    out.contactEmail = email;
  } else if (!partial) {
    out.contactEmail = "";
  }
  if (has("phone")) {
    out.phone = typeof input.phone === "string" ? input.phone.trim().slice(0, 30) : "";
  } else if (!partial) {
    out.phone = "";
  }
  if (!partial || has("leadTimeDays")) {
    out.leadTimeDays = wholeNumber(input.leadTimeDays ?? 7, "leadTimeDays", { min: 0, max: 365 });
  }
  return out;
}

export function validateMovementInput(input = {}) {
  const productId = typeof input.productId === "string" ? input.productId.trim() : "";
  if (!productId) throw new ValidationError("productId is required.");

  const type = input.type;
  if (!MOVEMENT_TYPES.includes(type)) {
    throw new ValidationError("type must be \"in\" (stock received) or \"out\" (stock issued).");
  }

  return {
    productId,
    type,
    quantity: wholeNumber(input.quantity, "quantity", { min: 1, max: 1_000_000 }),
    reason: cleanString(input.reason, "reason", { min: 2, max: 120 }),
  };
}

/** Derived stock status shown across the API and UI. */
export function stockStatus(product) {
  if (product.stock <= 0) return "out";
  if (product.stock <= product.reorderLevel) return "low";
  return "in";
}
