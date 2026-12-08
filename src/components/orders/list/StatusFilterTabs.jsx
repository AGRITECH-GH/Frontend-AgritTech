import { STATUS_FILTERS } from "@/lib/orderList";

/** The All / Pending / … buttons above the orders. The count, when given, sits on the chosen one. */
export default function StatusFilterTabs({ value, onChange, count = 0 }) {
  return (
    <div role="group" aria-label="Filter orders by status" className="mb-5 flex flex-wrap gap-2">
      {STATUS_FILTERS.map((f) => {
        const pressed = value === f.value;
        return (
          <button
            key={f.value}
            type="button"
            onClick={() => onChange(f.value)}
            aria-pressed={pressed}
            aria-label={pressed && count > 0 ? `${f.label} (${count})` : undefined}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              pressed
                ? "bg-primary text-white"
                : "border border-border bg-white text-muted hover:border-primary/50 hover:text-foreground"
            }`}
          >
            {f.label}
            {pressed && count > 0 && (
              <span aria-hidden="true" className="ml-1 rounded-full bg-white/20 px-1.5 text-[10px]">
                {count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
