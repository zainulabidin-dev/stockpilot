import Icon from "./Icon.jsx";

const NAV = [
  { id: "overview", label: "Overview", icon: "gauge" },
  { id: "products", label: "Products", icon: "box" },
  { id: "movements", label: "Stock movements", icon: "arrows" },
  { id: "suppliers", label: "Suppliers", icon: "truck" },
];

export default function Sidebar({ view, onNavigate, lowStockTotal }) {
  return (
    <aside className="sidebar">
      <div className="brand">
        <span className="brand-mark" aria-hidden="true">
          <Icon name="layers" size={20} />
        </span>
        <span>
          <strong>StockPilot</strong>
          <small>Inventory operations</small>
        </span>
      </div>

      <nav className="side-nav" aria-label="Main">
        {NAV.map((item) => (
          <button
            key={item.id}
            type="button"
            className={view === item.id ? "nav-item active" : "nav-item"}
            onClick={() => onNavigate(item.id)}
            aria-current={view === item.id ? "page" : undefined}
          >
            <Icon name={item.icon} size={17} />
            <span>{item.label}</span>
            {item.id === "overview" && lowStockTotal > 0 ? (
              <span className="nav-badge" aria-label={`${lowStockTotal} products need attention`}>
                {lowStockTotal}
              </span>
            ) : null}
          </button>
        ))}
      </nav>

      <p className="side-note">
        Demo workspace — the inventory shown is sample data for demonstration.
      </p>
    </aside>
  );
}
