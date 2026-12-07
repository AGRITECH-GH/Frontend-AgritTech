import { motion } from "framer-motion";
import { ShoppingCart, Trash2, Plus, Minus, Truck } from "lucide-react";
import { transition } from "@/motionConfig";
import { getPrimaryListingImageUrl } from "@/lib/listingImages";
import {
  getCartItemListing,
  getCartItemQuantity,
  getCartItemTotal,
  formatCartCurrency,
} from "@/lib/cartPricing";

const QUANTITY_BUTTON_CLASS =
  "flex h-7 w-7 items-center justify-center rounded-full text-muted transition-colors hover:bg-[#f5f6f1] hover:text-foreground disabled:cursor-not-allowed disabled:opacity-40";

const ItemImage = ({ src, alt }) =>
  src ? (
    <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-gray-100 sm:h-24 sm:w-24">
      <img src={src} alt={alt} width={48} height={48} className="h-full w-full object-cover" />
    </div>
  ) : (
    <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-xl bg-[#f0f4e5] text-primary sm:h-24 sm:w-24">
      <ShoppingCart className="h-5 w-5" />
    </div>
  );

const CartItemRow = ({
  item,
  isSelected,
  isUpdating,
  onToggleSelect,
  onChangeQuantity,
  onRemove,
}) => {
  const listing = getCartItemListing(item);
  const quantity = getCartItemQuantity(item);
  const productName = listing?.name || listing?.title;

  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={transition}
      className="rounded-2xl border border-border/60 bg-[#fcfdf9] p-4"
    >
      <div className="flex items-start gap-3">
        <input
          type="checkbox"
          checked={isSelected}
          onChange={onToggleSelect}
          aria-label={`Select ${productName || "item"}`}
          className="mt-1 h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
        />

        <ItemImage src={getPrimaryListingImageUrl(listing)} alt={listing?.name} />

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="truncate text-sm font-semibold text-foreground sm:text-base">
                {productName || "Product"}
              </h3>
              <p className="mt-1 text-xs text-muted">
                {listing?.category ? `${listing.category} • ` : ""}
                <span className="inline-flex items-center gap-1">
                  <Truck className="h-3 w-3" />
                  Express delivery
                </span>
              </p>
            </div>
            <button
              type="button"
              onClick={onRemove}
              className="text-muted transition-colors hover:text-red-600"
              aria-label="Remove item"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm font-semibold text-foreground">
              {formatCartCurrency(getCartItemTotal(item))}
            </p>
            <div className="inline-flex items-center gap-2 rounded-full border border-border bg-white px-2 py-1">
              <button
                type="button"
                onClick={() => onChangeQuantity(quantity - 1)}
                disabled={isUpdating}
                className={QUANTITY_BUTTON_CLASS}
                aria-label="Decrease quantity"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <span className="min-w-5 text-center text-sm font-semibold text-foreground">
                {isUpdating ? "…" : quantity}
              </span>
              <button
                type="button"
                onClick={() => onChangeQuantity(quantity + 1)}
                disabled={isUpdating}
                className={QUANTITY_BUTTON_CLASS}
                aria-label="Increase quantity"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default CartItemRow;
