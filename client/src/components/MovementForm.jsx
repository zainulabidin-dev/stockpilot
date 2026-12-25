import { useMemo, useState } from "react";
import { formatNumber } from "../lib/format.js";

export default function MovementForm({ products, initialProduct, initialType = "in", onSubmit, onClose }) {
  const [productId, setProductId] = useState(initialProduct?.id || products[0]?.id || "");
  const [type, setType] = useState(initialType);
  const [quantity, setQuantity] = useState("");
  const [reason, setReason] = useState("");
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [saving, setSaving] = useState(false);

  const product = useMemo(() => products.find((p) => p.id === productId), [products, productId]);
  const qty = Number(quantity);
  const preview =
    product && Number.isInteger(qty) && qty > 0
      ? type === "in"
        ? product.stock + qty
        : product.stock - qty
      : null;

  async function handleSubmit(event) {
    event.preventDefault();
    const found = {};
    if (!productId) found.productId = "Choose a product.";
    if (!Number.isInteger(qty) || qty < 1) found.quantity = "Enter a whole number of 1 or more.";
    if (type === "out" && product && qty > product.stock) {
      found.quantity = `Only ${formatNumber(product.stock)} unit(s) on hand — stock cannot go below zero.`;
    }
    if (reason.trim().length < 2) found.reason = "Add a short reason, e.g. “Supplier delivery” or “Orders dispatched”.";
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setSaving(true);
    setServerError("");
    try {
      await onSubmit({ productId, type, quantity: qty, reason: reason.trim() });
      onClose();
    } catch (err) {
      setServerError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      {serverError ? <p className="form-error" role="alert">{serverError}</p> : null}

      <div className="segmented" role="group" aria-label="Movement type">
        <button type="button" className={type === "in" ? "active" : ""} onClick={() => setType("in")}>
          Stock in
        </button>
        <button type="button" className={type === "out" ? "active" : ""} onClick={() => setType("out")}>
          Stock out
        </button>
      </div>

      <div className="form-grid single">
        <label className="form-field">
          <span>Product</span>
          <select value={productId} onChange={(e) => setProductId(e.target.value)}>
            {products.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} ({p.sku}) — {formatNumber(p.stock)} on hand
              </option>
            ))}
          </select>
          {errors.productId ? <small className="field-error">{errors.productId}</small> : null}
        </label>
        <label className="form-field">
          <span>Quantity</span>
          <input
            type="number"
            min="1"
            step="1"
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            placeholder="e.g. 40"
            autoFocus
          />
          {errors.quantity ? <small className="field-error">{errors.quantity}</small> : null}
        </label>
        <label className="form-field">
          <span>Reason</span>
          <input
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder={type === "in" ? "e.g. Supplier delivery — PO-1042" : "e.g. Online orders dispatched"}
          />
          {errors.reason ? <small className="field-error">{errors.reason}</small> : null}
        </label>
      </div>

      {product && preview !== null ? (
        <p className={preview < 0 ? "form-hint hint-danger" : "form-hint"}>
          {product.sku}: {formatNumber(product.stock)} → {formatNumber(preview)} units after this movement.
        </p>
      ) : null}

      <div className="form-actions">
        <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
        <button type="submit" className="btn btn-primary" disabled={saving || products.length === 0}>
          {saving ? "Recording…" : type === "in" ? "Record stock in" : "Record stock out"}
        </button>
      </div>
    </form>
  );
}
