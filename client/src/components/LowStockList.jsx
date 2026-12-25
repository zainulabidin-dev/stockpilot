import Icon from "./Icon.jsx";
import StatusBadge from "./StatusBadge.jsx";
import { formatNumber } from "../lib/format.js";

export default function LowStockList({ products, onAdjust }) {
  return (
    <section className="panel panel-alerts" aria-label="Low-stock alerts">
      <div className="panel-head">
        <h2>
          <Icon name="alert" size={17} /> Reorder watch
        </h2>
        <span className="panel-sub">{products.length} product(s)</span>
      </div>
      {products.length === 0 ? (
        <p className="all-clear">
          <Icon name="check" size={16} /> Everything is above its reorder level.
        </p>
      ) : (
        <ul className="alert-list">
          {products.map((product) => (
            <li key={product.id} className="alert-row">
              <span className="alert-main">
                <strong>{product.name}</strong>
                <small>
                  <span className="mono">{product.sku}</span>
                  {product.supplierName ? ` · ${product.supplierName.replace(" (demo)", "")}` : ""}
                </small>
              </span>
              <span className="alert-stock">
                <strong>{formatNumber(product.stock)}</strong>
                <small>reorder at {formatNumber(product.reorderLevel)}</small>
              </span>
              <StatusBadge status={product.status} />
              <button type="button" className="btn btn-small btn-ghost" onClick={() => onAdjust(product)}>
                Restock
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
