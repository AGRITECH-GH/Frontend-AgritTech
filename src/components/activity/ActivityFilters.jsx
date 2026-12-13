import { ACTIVITY_FILTERS, countActivity } from "@/lib/activityHistory";

/** The chips that narrow the list to one kind of event, with how many of each. */
const ActivityFilters = ({ items, activeFilter, onChange }) => (
  <div className="mb-6 flex flex-wrap gap-2">
    {ACTIVITY_FILTERS.map((f) => (
      <button
        key={f.id}
        type="button"
        onClick={() => onChange(f.id)}
        className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
          activeFilter === f.id
            ? "bg-primary text-white"
            : "bg-white text-muted ring-1 ring-border hover:text-foreground"
        }`}
      >
        {f.label}
        {f.id !== "all" && (
          <span className="ml-1.5 text-xs opacity-70">
            {countActivity(items, f.id)}
          </span>
        )}
      </button>
    ))}
  </div>
);

export default ActivityFilters;
