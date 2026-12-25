import { formatDateTime, formatNumber } from "../lib/format.js";
import { EmptyState } from "./StateViews.jsx";

export function MovementRow({ movement }) {
  const incoming = movement.type === "in";
  return (
    <li className="movement-row">
      <span className={`movement-dir ${incoming ? "dir-in" : "dir-out"}`} aria-label={incoming ? "Stock in" : "Stock out"}>
        {incoming ? "+" : "−"}
        {formatNumber(movement.quantity)}
      </span>
      <span className="movement-main">
        <strong>{movement.productName}</strong>
        <small>
          <span className="mono">{movement.sku}</span> · {movement.reason}
        </small>
      </span>
      <span className="movement-meta">
        <small>{formatDateTime(movement.createdAt)}</small>
        <small>{formatNumber(movement.stockAfter)} left</small>
      </span>
    </li>
  );
}

export default function MovementFeed({ movements, title = "Recent stock movements" }) {
  return (
    <section className="panel" aria-label={title}>
      <div className="panel-head">
        <h2>{title}</h2>
        <span className="panel-sub">latest first</span>
      </div>
      {movements.length === 0 ? (
        <EmptyState title="No movements recorded" message="Stock-in and stock-out entries will appear here." />
      ) : (
        <ul className="movement-list">
          {movements.map((movement) => (
            <MovementRow key={movement.id} movement={movement} />
          ))}
        </ul>
      )}
    </section>
  );
}
