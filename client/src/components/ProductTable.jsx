import Icon from "./Icon.jsx";
import StatusBadge from "./StatusBadge.jsx";
import { EmptyState } from "./StateViews.jsx";
import { formatMoney, formatNumber } from "../lib/format.js";

export default function ProductTable({ products, onEdit, onDelete, onAdjust, onAdd }) {
  if (products.length === 0) {
    return (
      <EmptyState
        title="No products match"
        message="Try a different search or filter — or add the product to your catalogue."
        action={
          <button type="button" className="btn btn-primary" onClick={onAdd}>
            <Icon name="plus" size={16} /> Add product
          </button>
        }
      />
    );
  }

  return (
    <div className="table-wrap">
      <table className="product-table">
        <thead>
          <tr>
            <th scope="col">Product</th>
            <th scope="col">Category</th>
            <th scope="col">Supplier</th>
            <th scope="col" className="num">Cost</th>
            <th scope="col" className="num">Price</th>
            <th scope="col" className="num">Stock</th>
            <th scope="col">Status</th>
            <th scope="col" className="num">Value</th>
            <th scope="col"><span className="sr-only">Actions</span></th>
          </tr>
        </thead>
        <tbody>
          {products.map((product) => (
            <tr key={product.id}>
              <td>
                <strong className="product-name">{product.name}</strong>
                <small className="mono muted">{product.sku}</small>
              </td>
              <td>{product.category}</td>
              <td className="muted">{product.supplierName ? product.supplierName.replace(" (demo)", "") : "—"}</td>
              <td className="num">{formatMoney(product.unitCost)}</td>
              <td className="num">{formatMoney(product.unitPrice)}</td>
              <td className="num">
                <strong>{formatNumber(product.stock)}</strong>
                <small className="muted block">reorder {formatNumber(product.reorderLevel)}</small>
              </td>
              <td><StatusBadge status={product.status} /></td>
              <td className="num">{formatMoney(product.stockValue)}</td>
              <td>
                <div className="row-actions">
                  <button type="button" className="btn btn-small btn-ghost" onClick={() => onAdjust(product)}>
                    Adjust
                  </button>
                  <button type="button" className="icon-btn" onClick={() => onEdit(product)} aria-label={`Edit ${product.name}`}>
                    <Icon name="edit" size={16} />
                  </button>
                  <button type="button" className="icon-btn danger" onClick={() => onDelete(product)} aria-label={`Delete ${product.name}`}>
                    <Icon name="trash" size={16} />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
