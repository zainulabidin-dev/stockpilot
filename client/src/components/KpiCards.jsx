import Icon from "./Icon.jsx";
import { formatMoney, formatNumber } from "../lib/format.js";

export default function KpiCards({ stats }) {
  const cards = [
    { label: "Total SKUs", value: formatNumber(stats.totalSkus), note: "distinct products tracked", icon: "box" },
    { label: "Units on hand", value: formatNumber(stats.unitsOnHand), note: "across all categories", icon: "layers" },
    {
      label: "Inventory value",
      value: formatMoney(stats.inventoryValue),
      note: `at cost · ${formatMoney(stats.retailValue)} at retail`,
      icon: "coins",
    },
    {
      label: "Needs attention",
      value: formatNumber(stats.lowStockCount + stats.outOfStockCount),
      note: `${stats.lowStockCount} low · ${stats.outOfStockCount} out of stock`,
      icon: "alert",
      tone: stats.lowStockCount + stats.outOfStockCount > 0 ? "warn" : "",
    },
  ];

  return (
    <section className="kpi-grid" aria-label="Key inventory figures">
      {cards.map((card) => (
        <article key={card.label} className={`kpi-card ${card.tone || ""}`}>
          <div className="kpi-top">
            <span className="kpi-label">{card.label}</span>
            <span className="kpi-icon" aria-hidden="true">
              <Icon name={card.icon} size={17} />
            </span>
          </div>
          <p className="kpi-value">{card.value}</p>
          <p className="kpi-note">{card.note}</p>
        </article>
      ))}
    </section>
  );
}
