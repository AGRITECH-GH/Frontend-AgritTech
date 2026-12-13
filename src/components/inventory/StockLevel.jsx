import { getStockPercent } from "@/lib/inventoryProducts";
import { getStatusDisplay } from "@/lib/inventoryStatusDisplay";

const MAX_BAR_PERCENT = 100;
const NOT_ON_SALE = { draft: "Not published", review: "Waiting for approval" };

const StockLevel = ({ product }) => {
  const percent = getStockPercent(product);
  return (
    <div className="w-32">
      {NOT_ON_SALE[product.status] ? (
        <span className="text-xs text-muted">{NOT_ON_SALE[product.status]}</span>
      ) : (
        <div className="mb-1 flex items-center justify-between">
          <span className="text-xs font-medium text-foreground">
            {Math.round(percent)}% full
          </span>
          <span className="text-xs text-muted">
            {product.stockLevel} {product.unit.toLowerCase()}
          </span>
        </div>
      )}
      <div className="h-1.5 overflow-hidden rounded-full bg-gray-200">
        <div
          className={`h-full ${getStatusDisplay(product.status).bar}`}
          style={{ width: `${Math.min(MAX_BAR_PERCENT, percent)}%` }}
        />
      </div>
    </div>
  );
};

export default StockLevel;
