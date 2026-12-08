import { motion } from "framer-motion";
import { getCartItemId } from "@/lib/cartPricing";
import CartItemRow from "./CartItemRow";

const CartItemList = ({
  items,
  selection,
  updatingItemId,
  onChangeQuantity,
  onRemove,
  onClearCart,
}) => (
  <motion.section
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    className="rounded-3xl border border-border/60 bg-white p-4 shadow-sm sm:p-5"
  >
    <div className="mb-4 flex items-center justify-between gap-4 border-b border-border/60 pb-3">
      <label className="inline-flex items-center gap-2 text-sm font-medium text-foreground">
        <input
          type="checkbox"
          checked={selection.allSelected}
          onChange={selection.toggleAll}
          className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
        />
        {selection.selectedItems.length}/{items.length} items selected
      </label>
      <button
        type="button"
        onClick={onClearCart}
        className="text-xs font-semibold text-red-600 transition-colors hover:text-red-700"
      >
        Clear Cart
      </button>
    </div>

    <div className="space-y-3">
      {items.map((item) => {
        const itemId = getCartItemId(item);
        if (!itemId) return null;
        return (
          <CartItemRow
            key={itemId}
            item={item}
            isSelected={selection.isSelected(itemId)}
            isUpdating={updatingItemId === itemId}
            onToggleSelect={() => selection.toggleItem(itemId)}
            onChangeQuantity={(nextQuantity) => onChangeQuantity(item, nextQuantity)}
            onRemove={() => onRemove(itemId)}
          />
        );
      })}
    </div>
  </motion.section>
);

export default CartItemList;
