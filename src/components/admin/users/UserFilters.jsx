import { Search } from "lucide-react";
import { PAGE_SIZE_OPTIONS, USER_ROLES } from "@/lib/adminUsers";

const SELECT_CLASS =
  "rounded-xl border border-border px-3 py-2 text-sm text-foreground focus:outline-none";

/** Search, role, status and page-size controls above the users table. */
const UserFilters = ({ filters, onFilterChange, limit, onPageSizeChange, onApply, onClear }) => (
  <div className="mb-6 rounded-2xl border border-border/60 bg-white p-4 shadow-sm">
    <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-5">
      <div className="flex items-center rounded-xl border border-border px-3 py-2">
        <Search className="mr-2 h-4 w-4 text-muted" />
        <input
          type="search"
          value={filters.search}
          onChange={(e) => onFilterChange("search", e.target.value)}
          placeholder="Search by name or email"
          className="w-full bg-transparent text-sm text-foreground placeholder:text-muted/60 focus:outline-none"
        />
      </div>

      <select
        value={filters.role}
        onChange={(e) => onFilterChange("role", e.target.value)}
        className={SELECT_CLASS}
      >
        <option value="">All Roles</option>
        {USER_ROLES.map((role) => (
          <option key={role} value={role}>{role}</option>
        ))}
      </select>

      <select
        value={filters.isActive}
        onChange={(e) => onFilterChange("isActive", e.target.value)}
        className={SELECT_CLASS}
      >
        <option value="">All Statuses</option>
        <option value="true">Active</option>
        <option value="false">Inactive</option>
      </select>

      <select
        value={limit}
        onChange={(e) => onPageSizeChange(Number(e.target.value))}
        className={SELECT_CLASS}
      >
        {PAGE_SIZE_OPTIONS.map((size) => (
          <option key={size} value={size}>{size} per page</option>
        ))}
      </select>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onApply}
          className="rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-white transition-opacity hover:opacity-90"
        >
          Apply
        </button>
        <button
          type="button"
          onClick={onClear}
          className="rounded-xl border border-border px-4 py-2 text-sm font-medium text-foreground hover:bg-surface"
        >
          Clear
        </button>
      </div>
    </div>
  </div>
);

export default UserFilters;
