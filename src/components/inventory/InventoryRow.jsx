import InventoryStatusBadge from "./InventoryStatusBadge";
import StockLevel from "./StockLevel";

const ProductImage = ({ product }) =>
  product.imageUrl ? (
    <img
      src={product.imageUrl}
      alt={product.name}
      width={40}
      height={40}
      className="h-10 w-10 rounded-lg object-cover"
    />
  ) : (
    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gray-100 text-lg">
      {product.image}
    </div>
  );

const InventoryRow = ({ product, actions }) => (
  <tr className="border-b border-border/50 hover:bg-surface/30">
    <td className="px-4 py-3">
      <ProductImage product={product} />
    </td>
    <td className="px-4 py-3">
      <div>
        <p className="font-medium text-foreground">{product.name}</p>
        <p className="text-xs text-muted">SKU: {product.sku}</p>
      </div>
    </td>
    <td className="px-4 py-3">
      <span className="inline-flex items-center rounded-full bg-primary/10 px-2 py-1 text-xs text-primary">
        {product.category}
      </span>
    </td>
    <td className="px-4 py-3">
      <StockLevel product={product} />
    </td>
    <td className="px-4 py-3">
      <span className="font-medium text-foreground">
        ₵{product.price.toFixed(2)} / {product.unit}
      </span>
    </td>
    <td className="px-4 py-3">
      <InventoryStatusBadge status={product.status} />
    </td>
    <td className="px-4 py-3">{actions}</td>
  </tr>
);

export default InventoryRow;
