import { useState } from "react";
import { Search } from "lucide-react";
import { PAGE_SIZE_OPTIONS, USER_ROLES, roleLabel } from "@/lib/adminUsers";

const SELECT_CLASS =
  "rounded-xl border border-border px-3 py-2 text-sm text-foreground focus:outline-none";

/**
 * Search (applied on Enter or the Search button), plus role, status and
 * page-size selects that apply as soon as they change.
 */
const UserFilters = ({ filters, onFilterChange, limit, onPageSizeChange, onClear }) => {
  const [search, setSearch] = useState(filters.search);

  const applySearch = (event) => {
    event.preventDefault();
    onFilterChange("search", search);
  };

  const clear = () => {
    setSearch("");
    onClear();
  };

  return (
    <form
      role="search"
      onSubmit={applySearch}
      className="mb-6 rounded-2xl border border-border/60 bg-white p-4 shadow-sm"
    >
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-5">
        <div className="flex items-center rounded-xl border border-border px-3 py-2">
          <Search className="mr-2 h-4 w-4 text-muted" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Name or email"
            aria-label="Search users by name or email"
            className="w-full bg-transparent text-sm text-foreground placeholder:text-muted/60 focus:outline-none"
          />
        </div>

        <select
          value={filters.role}
          onChange={(e) => onFilterChange("role", e.target.value)}
          aria-label="Filter by role"
          className={SELECT_CLASS}
        >
          <option value="">All Roles</option>
          {USER_ROLES.map((role) => (
            <option key={role} value={role}>{roleLabel(role)}</option>
          ))}
        </select>

        <select
          value={filters.isActive}
          onChange={(e) => onFilterChange("isActive", e.target.value)}
          aria-label="Filter by status"
          className={SELECT_CLASS}
        >
          <option value="">All Statuses</option>
          <option value="true">Active</option>
          <option value="false">Inactive</option>
        </select>

        <select
          value={limit}
          onChange={(e) => onPageSizeChange(Number(e.target.value))}
          aria-label="Users per page"
          className={SELECT_CLASS}
        >
          {PAGE_SIZE_OPTIONS.map((size) => (
            <option key={size} value={size}>{size} per page</option>
          ))}
        </select>

        <div className="flex items-center gap-2">
          <button
            type="submit"
            className="rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-white transition-opacity hover:opacity-90"
          >
            Search
          </button>
          <button
            type="button"
            onClick={clear}
            className="rounded-xl border border-border px-4 py-2 text-sm font-medium text-foreground hover:bg-surface"
          >
            Clear
          </button>
        </div>
      </div>
    </form>
  );
};

export default UserFilters;
