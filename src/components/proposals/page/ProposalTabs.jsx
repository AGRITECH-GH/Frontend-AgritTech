import { BARTER_TABS, countForTab } from "@/lib/barterProposals";

export default function ProposalTabs({ activeTab, onChange, stats }) {
  return (
    <div className="flex items-center gap-1">
      {BARTER_TABS.map(({ key, label }) => {
        const isActive = activeTab === key;
        const count = countForTab(stats, key);
        return (
          <button
            key={key}
            type="button"
            onClick={() => onChange(key)}
            className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
              isActive ? "border border-primary bg-white text-primary shadow-sm" : "text-foreground/60 hover:text-foreground"
            }`}
          >
            {label}
            {count !== null && (
              <span className={`ml-1.5 text-xs ${isActive ? "text-primary" : "text-muted"}`}>({count})</span>
            )}
          </button>
        );
      })}
    </div>
  );
}
