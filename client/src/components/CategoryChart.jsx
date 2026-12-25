import { formatMoney, formatNumber } from "../lib/format.js";
import { EmptyState } from "./StateViews.jsx";

// Hand-rolled bar chart (no chart library): units on hand per category,
// scaled to the largest category, with value labels for scanning.
export default function CategoryChart({ breakdown }) {
  const max = Math.max(1, ...breakdown.map((row) => row.units));

  return (
    <section className="panel" aria-label="Stock by category">
      <div className="panel-head">
        <h2>Stock by category</h2>
        <span className="panel-sub">units on hand</span>
      </div>
      {breakdown.length === 0 ? (
        <EmptyState title="No categories yet" message="Add a product and its category will appear here." />
      ) : (
        <ul className="chart">
          {breakdown.map((row) => (
            <li key={row.category} className="chart-row">
              <span className="chart-label">{row.category}</span>
              <span className="chart-track" role="img" aria-label={`${row.category}: ${row.units} units`}>
                <span className="chart-bar" style={{ width: `${Math.max(2, (row.units / max) * 100)}%` }} />
              </span>
              <span className="chart-value">
                {formatNumber(row.units)} <small>· {formatMoney(row.value)}</small>
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
