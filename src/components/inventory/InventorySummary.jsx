import StatCard from "@/components/dashboard/StatCard";

const InventorySummary = ({ stats }) => (
  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
    <StatCard
      label="Total Value"
      value={`₵${stats.totalValue}`}
      icon="dollar"
    />
    <StatCard
      label="Items Low in Stock"
      value={stats.lowStockCount.toString()}
      icon="tag"
      trend="Needs attention"
      trendType="warning"
    />
    <StatCard
      label="Out of Stock"
      value={stats.outOfStockCount.toString()}
      icon="repeat"
      trend="Not available to buyers"
      trendType="negative"
    />
  </div>
);

export default InventorySummary;
