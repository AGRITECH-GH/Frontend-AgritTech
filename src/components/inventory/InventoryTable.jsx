import { useState } from "react";
import InventoryRow from "./InventoryRow";
import InventoryRowActions from "./InventoryRowActions";

const COLUMNS = ["Image", "Product Name", "Category", "Stock Level", "Price", "Status", "Actions"];

/** The products table. Holds which row, if any, is asking to confirm a delete. */
const InventoryTable = ({
  products,
  emptyMessage,
  editingProductId,
  publishingProductId,
  onEdit,
  onDelete,
  onPublish,
}) => {
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  return (
    <div className="mb-6 overflow-x-auto rounded-lg border border-border bg-white shadow-sm">
      <table className="w-full min-w-[800px] text-sm">
        <thead className="border-b border-border bg-white">
          <tr>
            {COLUMNS.map((column) => (
              <th key={column} className="px-4 py-3 text-left font-medium text-foreground">
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {products.length > 0 ? (
            products.map((product) => (
              <InventoryRow
                key={product.id}
                product={product}
                actions={
                  <InventoryRowActions
                    isDraft={product.status === "draft"}
                    isConfirmingDelete={confirmDeleteId === product.id}
                    isLoadingEdit={editingProductId === product.id}
                    isPublishing={publishingProductId === product.id}
                    onEdit={() => onEdit(product)}
                    onRequestDelete={() => setConfirmDeleteId(product.id)}
                    onConfirmDelete={() => {
                      onDelete(product.id);
                      setConfirmDeleteId(null);
                    }}
                    onCancelDelete={() => setConfirmDeleteId(null)}
                    onPublish={() => onPublish(product.id)}
                  />
                }
              />
            ))
          ) : (
            <tr>
              <td colSpan={COLUMNS.length} className="px-4 py-8 text-center text-muted">
                {emptyMessage}
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

export default InventoryTable;
