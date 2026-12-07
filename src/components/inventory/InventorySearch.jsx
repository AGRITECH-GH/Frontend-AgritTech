import { useId } from "react";
import { Search } from "lucide-react";

/** Filters the farmer's own products as they type. */
const InventorySearch = ({ value, onChange }) => {
  const inputId = useId();
  return (
    <div className="flex w-full items-center rounded-full border border-border bg-white px-3 py-2 focus-within:border-primary focus-within:ring-1 focus-within:ring-primary sm:w-64">
      <label htmlFor={inputId} className="sr-only">
        Search inventory
      </label>
      <Search className="mr-2 h-4 w-4 shrink-0 text-muted" aria-hidden="true" />
      <input
        id={inputId}
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Name, SKU or category"
        className="w-full bg-transparent text-sm text-foreground placeholder:text-muted/60 focus:outline-none"
      />
    </div>
  );
};

export default InventorySearch;
