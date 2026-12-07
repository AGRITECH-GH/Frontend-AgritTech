import StatCard from "@/components/dashboard/StatCard";
import { formatCompactCedis } from "@/lib/inventoryProducts";

const AddProductSummary = ({ stats }) => (
  <div className="flex flex-col gap-4 sm:flex-row">
    <StatCard label="Total Items" value={stats.totalItems.toString()} icon="tag" />
    <StatCard label="Drafts" value={stats.draftCount.toString()} icon="clock" />
    <StatCard label="Est. Value" value={formatCompactCedis(stats.totalValue)} icon="dollar" />
  </div>
);

export default AddProductSummary;
