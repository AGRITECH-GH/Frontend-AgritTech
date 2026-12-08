import { STATUS_FILTERS } from "@/lib/orderList";

/** The All / Pending / … buttons above the orders. The count, when given, sits on All. */
export default function StatusFilterTabs({ value, onChange, count = 0 }) {
  return (
    <div className="mb-5 flex flex-wrap gap-2">
      {STATUS_FILTERS.map((f) => (
        <button
          key={f.value}
          type="button"
          onClick={() => onChange(f.value)}
          className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
            value === f.value
              ? "bg-primary text-white"
              : "border border-border bg-white text-muted hover:border-primary/50 hover:text-foreground"
          }`}
        >
          {f.label}
          {f.value === "" && count > 0 && (
            <span className="ml-1 rounded-full bg-white/20 px-1.5 text-[10px]">
              {count}
            </span>
          )}
        </button>
      ))}
    </div>
  );
}
