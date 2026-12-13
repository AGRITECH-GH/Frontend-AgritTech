import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search } from "lucide-react";

/** Searches the marketplace from the dashboard; an empty search just opens it. */
export default function DashboardSearch({ placeholder, onSearched, className = "" }) {
  const navigate = useNavigate();
  const [value, setValue] = useState("");

  const submit = (event) => {
    event.preventDefault();
    const query = value.trim();
    navigate(query ? `/marketplace?${new URLSearchParams({ search: query })}` : "/marketplace");
    onSearched?.();
  };

  return (
    <form
      role="search"
      onSubmit={submit}
      className={`items-center rounded-xl border border-border bg-surface px-3 py-2 focus-within:border-primary ${className}`}
    >
      <Search className="mr-2 h-4 w-4 shrink-0 text-muted" aria-hidden="true" />
      <input
        type="search"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder={placeholder}
        aria-label="Search the marketplace"
        className="w-full min-w-0 bg-transparent text-sm text-foreground placeholder:text-muted/60 focus:outline-none"
      />
    </form>
  );
}
