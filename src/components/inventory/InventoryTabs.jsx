const InventoryTabs = ({ tabs, activeTab, onSelect }) => (
  <div className="flex gap-6 overflow-x-auto border-b border-border pb-4 scrollbar-hide sm:pb-0">
    {tabs.map((tab) => (
      <button
        type="button"
        key={tab.id}
        onClick={() => onSelect(tab.id)}
        className={`whitespace-nowrap text-sm font-medium transition-colors ${
          activeTab === tab.id
            ? "border-b-2 border-primary pb-2 text-primary sm:border-b-0 sm:pb-4"
            : "text-muted hover:text-foreground"
        }`}
      >
        {tab.label}{" "}
        <span className="ml-1 text-xs text-muted">{tab.count}</span>
      </button>
    ))}
  </div>
);

export default InventoryTabs;
