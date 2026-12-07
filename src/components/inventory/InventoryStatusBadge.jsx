import { getStatusDisplay } from "@/lib/inventoryStatusDisplay";

const InventoryStatusBadge = ({ status }) => {
  const { label, badge } = getStatusDisplay(status);
  return (
    <span className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${badge}`}>
      {label}
    </span>
  );
};

export default InventoryStatusBadge;
