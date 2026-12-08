import { Search } from "lucide-react";

export default function ProposalSearch({ value, onChange }) {
  return (
    <label className="flex items-center gap-2 rounded-xl border border-border bg-white px-3 py-2 sm:w-64">
      <span className="sr-only">Search proposals</span>
      <Search className="h-4 w-4 shrink-0 text-muted" aria-hidden="true" />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Search by item or farmer…"
        className="w-full bg-transparent text-sm text-foreground placeholder:text-muted/60 focus:outline-none"
      />
    </label>
  );
}
