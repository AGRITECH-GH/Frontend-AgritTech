import { useMemo, useState } from "react";
import { getCartItemId } from "@/lib/cartPricing";

const getItemIds = (items) => items.map(getCartItemId).filter(Boolean);

const reconcileSelection = (selectedIds, currentIds) => {
  if (selectedIds.length === 0) return currentIds;
  const stillPresent = selectedIds.filter((id) => currentIds.includes(id));
  return stillPresent.length > 0 ? stillPresent : currentIds;
};

/**
 * Which cart items the shopper has ticked. Everything starts selected; when
 * the cart changes, removed items leave the selection, and if nothing
 * selected is left, every item is selected again.
 */
export function useCartSelection(items) {
  const [selectedIds, setSelectedIds] = useState([]);
  const [reconciledItems, setReconciledItems] = useState(null);

  if (items !== reconciledItems) {
    setReconciledItems(items);
    setSelectedIds((prev) => reconcileSelection(prev, getItemIds(items)));
  }

  const selectedItems = useMemo(
    () => items.filter((item) => selectedIds.includes(getCartItemId(item))),
    [items, selectedIds],
  );

  const allIds = getItemIds(items);
  const allSelected =
    allIds.length > 0 && allIds.every((id) => selectedIds.includes(id));

  const isSelected = (id) => selectedIds.includes(id);

  const toggleItem = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((itemId) => itemId !== id) : [...prev, id],
    );
  };

  const toggleAll = () => setSelectedIds(allSelected ? [] : allIds);

  return { selectedItems, allSelected, isSelected, toggleItem, toggleAll };
}
