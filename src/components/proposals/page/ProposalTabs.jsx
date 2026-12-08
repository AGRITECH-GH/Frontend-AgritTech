import { BARTER_TABS } from "@/lib/barterProposals";

/** Narrows the list; the chosen tab is marked as pressed. */
export default function ProposalTabs({ activeTab, onChange, counts }) {
  return (
    <div role="group" aria-label="Show proposals" className="flex flex-wrap items-center gap-1">
      {BARTER_TABS.map(({ key, label }) => {
        const isActive = activeTab === key;
        const count = counts[key];
        const highlight = key === "needs-reply" && count > 0 && !isActive;
        return (
          <button
            key={key}
            type="button"
            onClick={() => onChange(key)}
            aria-pressed={isActive}
            aria-label={`${label} (${count})`}
            className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
              isActive
                ? "border border-primary bg-white text-primary shadow-sm"
                : highlight
                  ? "border border-orange-200 bg-orange-50 text-orange-700"
                  : "text-foreground/60 hover:text-foreground"
            }`}
          >
            {label}
            <span aria-hidden="true" className={`ml-1.5 text-xs ${isActive ? "text-primary" : "text-muted"}`}>
              ({count})
            </span>
          </button>
        );
      })}
    </div>
  );
}
