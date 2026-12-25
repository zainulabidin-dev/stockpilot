import { useMemo, useState } from "react";
import Icon from "../components/Icon.jsx";
import MovementFeed from "../components/MovementFeed.jsx";
import { formatNumber } from "../lib/format.js";

export default function MovementsView({ movements, onRecord }) {
  const [filter, setFilter] = useState("all");

  const filtered = useMemo(
    () => (filter === "all" ? movements : movements.filter((m) => m.type === filter)),
    [movements, filter]
  );

  const totals = useMemo(
    () => ({
      in: movements.filter((m) => m.type === "in").reduce((sum, m) => sum + m.quantity, 0),
      out: movements.filter((m) => m.type === "out").reduce((sum, m) => sum + m.quantity, 0),
    }),
    [movements]
  );

  return (
    <>
      <div className="toolbar toolbar-standalone">
        <div className="segmented" role="group" aria-label="Filter movements">
          <button type="button" className={filter === "all" ? "active" : ""} onClick={() => setFilter("all")}>
            All
          </button>
          <button type="button" className={filter === "in" ? "active" : ""} onClick={() => setFilter("in")}>
            Stock in · {formatNumber(totals.in)}
          </button>
          <button type="button" className={filter === "out" ? "active" : ""} onClick={() => setFilter("out")}>
            Stock out · {formatNumber(totals.out)}
          </button>
        </div>
        <span className="toolbar-spacer" />
        <button type="button" className="btn btn-primary" onClick={() => onRecord(null, "in")}>
          <Icon name="plus" size={16} /> Record movement
        </button>
      </div>
      <MovementFeed movements={filtered} title="Movement ledger" />
    </>
  );
}
