import { Link } from "react-router-dom";
import { Package } from "lucide-react";
import PanelHeader from "./PanelHeader";

const STOCK_TONES = {
  good: "bg-green-50 text-green-700",
  neutral: "bg-gray-100 text-gray-700",
  warning: "bg-amber-50 text-amber-800",
  danger: "bg-red-50 text-red-700",
};

const StockLeft = ({ stockLeft }) => (
  <span className={`inline-flex w-fit shrink-0 justify-self-end whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-semibold ${STOCK_TONES[stockLeft.tone]}`}>
    {stockLeft.label}
  </span>
);

const ProductImage = ({ product }) => (
  <span className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-green-50">
    {product.imageUrl ? (
      <img src={product.imageUrl} alt="" className="h-full w-full object-cover" />
    ) : (
      <Package className="h-4 w-4 text-primary" aria-hidden="true" />
    )}
  </span>
);

/** A listing: a table row from small screens up, a compact card on phones. */
const ProductRow = ({ product }) => (
  <li className="py-3">
    <div className="flex items-center gap-3 sm:grid sm:grid-cols-[2fr_1fr_1.2fr_6.5rem] sm:gap-3">
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <ProductImage product={product} />
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-foreground">{product.name}</p>
          <p className="text-xs text-muted sm:hidden">
            {product.stock} · {product.price}
          </p>
        </div>
      </div>
      <span className="hidden text-sm text-muted sm:block">{product.stock}</span>
      <span className="hidden text-sm font-semibold text-foreground sm:block">{product.price}</span>
      <StockLeft stockLeft={product.stockLeft} />
    </div>
  </li>
);

/** The farmer's first few active listings, with how much of each is left. */
export default function ActiveListingsPanel({ products }) {
  return (
    <section aria-labelledby="active-listings-title" className="self-start rounded-2xl bg-white p-5 shadow-sm">
      <PanelHeader id="active-listings-title" title="Active listings" linkTo="/farmer/inventory" linkLabel="See all" />

      {products.length === 0 ? (
        <div className="py-8 text-center">
          <p className="text-sm text-muted">You have no active listings.</p>
          <Link to="/farmer/inventory/add-product" className="mt-2 inline-block text-sm font-semibold text-primary hover:underline">
            Add a product
          </Link>
        </div>
      ) : (
        <>
          <div
            aria-hidden="true"
            className="mb-1 hidden grid-cols-[2fr_1fr_1.2fr_6.5rem] gap-3 px-1 text-xs font-semibold uppercase tracking-wide text-muted sm:grid"
          >
            <span>Product</span>
            <span>In stock</span>
            <span>Price</span>
            <span className="text-right">Left</span>
          </div>
          <ul className="divide-y divide-border/60 px-1">
            {products.map((product) => (
              <ProductRow key={product.id} product={product} />
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
