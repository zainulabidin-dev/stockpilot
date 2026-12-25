import { useState } from "react";
import { CATEGORIES } from "../lib/format.js";

const EMPTY = {
  name: "",
  sku: "",
  category: "Packaging",
  supplierId: "",
  unitCost: "",
  unitPrice: "",
  stock: "0",
  reorderLevel: "5",
};

function validate(form) {
  const errors = {};
  if (form.name.trim().length < 2) errors.name = "Give the product a name (at least 2 characters).";
  if (!/^[A-Za-z0-9][A-Za-z0-9-]{2,23}$/.test(form.sku.trim())) {
    errors.sku = "SKU must be 3-24 letters, numbers or hyphens.";
  }
  for (const field of ["unitCost", "unitPrice"]) {
    const value = Number(form[field]);
    if (form[field] === "" || !Number.isFinite(value) || value < 0) {
      errors[field] = "Enter an amount of 0 or more.";
    }
  }
  for (const field of ["stock", "reorderLevel"]) {
    const value = Number(form[field]);
    if (!Number.isInteger(value) || value < 0) errors[field] = "Enter a whole number of 0 or more.";
  }
  return errors;
}

export default function ProductForm({ initial, suppliers, onSubmit, onClose }) {
  const [form, setForm] = useState(() =>
    initial
      ? {
          name: initial.name,
          sku: initial.sku,
          category: initial.category,
          supplierId: initial.supplierId || "",
          unitCost: String(initial.unitCost),
          unitPrice: String(initial.unitPrice),
          stock: String(initial.stock),
          reorderLevel: String(initial.reorderLevel),
        }
      : EMPTY
  );
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [saving, setSaving] = useState(false);

  const set = (field) => (event) => setForm((prev) => ({ ...prev, [field]: event.target.value }));

  async function handleSubmit(event) {
    event.preventDefault();
    const found = validate(form);
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    setSaving(true);
    setServerError("");
    try {
      await onSubmit({
        name: form.name.trim(),
        sku: form.sku.trim().toUpperCase(),
        category: form.category,
        supplierId: form.supplierId || null,
        unitCost: Number(form.unitCost),
        unitPrice: Number(form.unitPrice),
        stock: Number(form.stock),
        reorderLevel: Number(form.reorderLevel),
      });
      onClose();
    } catch (err) {
      setServerError(err.message);
    } finally {
      setSaving(false);
    }
  }

  const field = (label, name, input) => (
    <label className="form-field">
      <span>{label}</span>
      {input}
      {errors[name] ? <small className="field-error">{errors[name]}</small> : null}
    </label>
  );

  return (
    <form onSubmit={handleSubmit} noValidate>
      {serverError ? <p className="form-error" role="alert">{serverError}</p> : null}
      <div className="form-grid">
        {field("Product name", "name", <input value={form.name} onChange={set("name")} placeholder="e.g. Kraft shipping box — medium" autoFocus />)}
        {field("SKU", "sku", <input value={form.sku} onChange={set("sku")} placeholder="e.g. PKG-BOX-M25" className="mono" />)}
        {field(
          "Category",
          "category",
          <select value={form.category} onChange={set("category")}>
            {CATEGORIES.map((category) => (
              <option key={category} value={category}>{category}</option>
            ))}
          </select>
        )}
        {field(
          "Supplier",
          "supplierId",
          <select value={form.supplierId} onChange={set("supplierId")}>
            <option value="">No supplier</option>
            {suppliers.map((supplier) => (
              <option key={supplier.id} value={supplier.id}>{supplier.name}</option>
            ))}
          </select>
        )}
        {field("Unit cost (£)", "unitCost", <input type="number" min="0" step="0.01" value={form.unitCost} onChange={set("unitCost")} placeholder="0.00" />)}
        {field("Unit price (£)", "unitPrice", <input type="number" min="0" step="0.01" value={form.unitPrice} onChange={set("unitPrice")} placeholder="0.00" />)}
        {field("Stock on hand", "stock", <input type="number" min="0" step="1" value={form.stock} onChange={set("stock")} />)}
        {field("Reorder level", "reorderLevel", <input type="number" min="0" step="1" value={form.reorderLevel} onChange={set("reorderLevel")} />)}
      </div>
      {initial ? (
        <p className="form-hint">Changing stock on hand here is recorded in the movement ledger as a manual adjustment.</p>
      ) : null}
      <div className="form-actions">
        <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
        <button type="submit" className="btn btn-primary" disabled={saving}>
          {saving ? "Saving…" : initial ? "Save changes" : "Add product"}
        </button>
      </div>
    </form>
  );
}
