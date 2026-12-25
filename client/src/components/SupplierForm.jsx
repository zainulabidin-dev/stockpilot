import { useState } from "react";

export default function SupplierForm({ onSubmit, onClose }) {
  const [form, setForm] = useState({ name: "", contactEmail: "", phone: "", leadTimeDays: "7" });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [saving, setSaving] = useState(false);

  const set = (field) => (event) => setForm((prev) => ({ ...prev, [field]: event.target.value }));

  async function handleSubmit(event) {
    event.preventDefault();
    const found = {};
    if (form.name.trim().length < 2) found.name = "Give the supplier a name (at least 2 characters).";
    if (form.contactEmail.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.contactEmail.trim())) {
      found.contactEmail = "Enter a valid email address, or leave it blank.";
    }
    const lead = Number(form.leadTimeDays);
    if (!Number.isInteger(lead) || lead < 0 || lead > 365) found.leadTimeDays = "Enter whole days between 0 and 365.";
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setSaving(true);
    setServerError("");
    try {
      await onSubmit({
        name: form.name.trim(),
        contactEmail: form.contactEmail.trim(),
        phone: form.phone.trim(),
        leadTimeDays: lead,
      });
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
      <div className="form-grid">
        <label className="form-field span-2">
          <span>Supplier name</span>
          <input value={form.name} onChange={set("name")} placeholder="e.g. Northline Packaging Co." autoFocus />
          {errors.name ? <small className="field-error">{errors.name}</small> : null}
        </label>
        <label className="form-field">
          <span>Contact email (optional)</span>
          <input type="email" value={form.contactEmail} onChange={set("contactEmail")} placeholder="orders@example.com" />
          {errors.contactEmail ? <small className="field-error">{errors.contactEmail}</small> : null}
        </label>
        <label className="form-field">
          <span>Phone (optional)</span>
          <input value={form.phone} onChange={set("phone")} placeholder="+44 …" />
        </label>
        <label className="form-field">
          <span>Typical lead time (days)</span>
          <input type="number" min="0" max="365" step="1" value={form.leadTimeDays} onChange={set("leadTimeDays")} />
          {errors.leadTimeDays ? <small className="field-error">{errors.leadTimeDays}</small> : null}
        </label>
      </div>
      <div className="form-actions">
        <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
        <button type="submit" className="btn btn-primary" disabled={saving}>
          {saving ? "Saving…" : "Add supplier"}
        </button>
      </div>
    </form>
  );
}
