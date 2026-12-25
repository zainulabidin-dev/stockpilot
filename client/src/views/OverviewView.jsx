import KpiCards from "../components/KpiCards.jsx";
import CategoryChart from "../components/CategoryChart.jsx";
import LowStockList from "../components/LowStockList.jsx";
import MovementFeed from "../components/MovementFeed.jsx";

export default function OverviewView({ stats, onAdjust }) {
  return (
    <>
      <KpiCards stats={stats} />
      <div className="overview-grid">
        <CategoryChart breakdown={stats.categoryBreakdown} />
        <LowStockList products={stats.lowStockProducts} onAdjust={onAdjust} />
      </div>
      <MovementFeed movements={stats.recentMovements} />
    </>
  );
}
