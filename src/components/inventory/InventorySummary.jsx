import StatCard from "@/components/dashboard/StatCard";

const InventorySummary = ({ stats }) => (
  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
    <StatCard
      label="Total Value"
      value={`₵${stats.totalValue}`}
      icon="dollar"
      trend="+2.5%"
      trendType="positive"
    />
    <StatCard
      label="Items Low in Stock"
      value={stats.lowStockCount.toString()}
      icon="tag"
      trend="Needs attention"
      trendType="warning"
    />
    <StatCard
      label="Restock Orders Pending"
      value={stats.restockPending.toString()}
      icon="repeat"
      trend="In progress"
      trendType="neutral"
    />
  </div>
);

export default InventorySummary;
