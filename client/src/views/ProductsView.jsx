import { useMemo, useState } from "react";
import Icon from "../components/Icon.jsx";
import ProductTable from "../components/ProductTable.jsx";
import { CATEGORIES, formatNumber } from "../lib/format.js";
import { downloadProductsCsv } from "../lib/csv.js";

export default function ProductsView({ products, onAdd, onEdit, onDelete, onAdjust }) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [status, setStatus] = useState("");

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return products.filter((product) => {
      if (category && product.category !== category) return false;
      if (status && product.status !== status) return false;
      if (term && !`${product.name} ${product.sku} ${product.category} ${product.supplierName || ""}`.toLowerCase().includes(term)) return false;
      return true;
    });
  }, [products, search, category, status]);

  return (
    <section className="panel panel-flush" aria-label="Products">
      <div className="toolbar">
        <label className="search-box">
          <Icon name="search" size={16} />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, SKU or supplier…"
            aria-label="Search products"
          />
        </label>
        <select value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Filter by category">
          <option value="">All categories</option>
          {CATEGORIES.map((item) => (
            <option key={item} value={item}>{item}</option>
          ))}
        </select>
        <select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter by stock status">
          <option value="">Any status</option>
          <option value="in">In stock</option>
          <option value="low">Low stock</option>
          <option value="out">Out of stock</option>
        </select>
        <span className="toolbar-spacer" />
        <button
          type="button"
          className="btn btn-ghost"
          onClick={() => downloadProductsCsv(filtered)}
          disabled={filtered.length === 0}
        >
          <Icon name="download" size={16} /> Export CSV
        </button>
        <button type="button" className="btn btn-primary" onClick={onAdd}>
          <Icon name="plus" size={16} /> Add product
        </button>
      </div>

      <p className="result-count" role="status">
        Showing {formatNumber(filtered.length)} of {formatNumber(products.length)} products
        {search || category || status ? " (filtered — CSV export uses this list)" : ""}
      </p>

      <ProductTable products={filtered} onEdit={onEdit} onDelete={onDelete} onAdjust={onAdjust} onAdd={onAdd} />
    </section>
  );
}
