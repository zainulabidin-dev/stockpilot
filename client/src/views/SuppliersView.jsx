import Icon from "../components/Icon.jsx";
import { EmptyState } from "../components/StateViews.jsx";
import { formatNumber } from "../lib/format.js";

export default function SuppliersView({ suppliers, onAdd }) {
  return (
    <>
      <div className="toolbar toolbar-standalone">
        <p className="toolbar-note">
          {formatNumber(suppliers.length)} supplier(s) on file. Lead time helps you reorder before stock runs out.
        </p>
        <span className="toolbar-spacer" />
        <button type="button" className="btn btn-primary" onClick={onAdd}>
          <Icon name="plus" size={16} /> Add supplier
        </button>
      </div>

      {suppliers.length === 0 ? (
        <section className="panel">
          <EmptyState
            title="No suppliers yet"
            message="Add your first supplier, then assign products to them."
            action={
              <button type="button" className="btn btn-primary" onClick={onAdd}>
                <Icon name="plus" size={16} /> Add supplier
              </button>
            }
          />
        </section>
      ) : (
        <section className="supplier-grid" aria-label="Suppliers">
          {suppliers.map((supplier) => (
            <article key={supplier.id} className="supplier-card">
              <div className="supplier-head">
                <span className="supplier-mark" aria-hidden="true">
                  <Icon name="truck" size={18} />
                </span>
                <h3>{supplier.name}</h3>
              </div>
              <dl className="supplier-facts">
                <div>
                  <dt>Products</dt>
                  <dd>{formatNumber(supplier.productCount)}</dd>
                </div>
                <div>
                  <dt>Units on hand</dt>
                  <dd>{formatNumber(supplier.unitsOnHand)}</dd>
                </div>
                <div>
                  <dt>Lead time</dt>
                  <dd>{formatNumber(supplier.leadTimeDays)} days</dd>
                </div>
              </dl>
              <p className="supplier-contact">
                {supplier.contactEmail || "No contact email on file"}
                {supplier.phone ? ` · ${supplier.phone}` : ""}
              </p>
            </article>
          ))}
        </section>
      )}
    </>
  );
}
