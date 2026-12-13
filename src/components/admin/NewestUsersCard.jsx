import { Link } from "react-router-dom";
import { AlertCircle, Eye, Search } from "lucide-react";
import { UserRowsSkeleton } from "@/components/admin/AdminDashboardSkeleton";
import { RoleBadge } from "@/components/admin/users/UserBadges";
import { formatShortDate } from "@/lib/farmerDashboard";

const initials = (name) =>
  name
    .split(" ")
    .slice(0, 2)
    .map((n) => n[0])
    .join("")
    .toUpperCase();

const PAGE_BUTTON =
  "rounded-lg border border-border px-4 py-1.5 text-xs font-semibold text-foreground transition-colors hover:bg-surface disabled:cursor-not-allowed disabled:opacity-40";

/** A switch that saves the account's active state; your own account can't be switched off. */
const ActiveSwitch = ({ user, isSelf, busy, onToggle }) => {
  const label = user.isActive
    ? `Suspend ${user.name}`
    : `Reactivate ${user.name}`;
  return (
    <button
      type="button"
      aria-label={isSelf ? "You can't suspend your own account" : label}
      title={isSelf ? "You can't suspend your own account" : label}
      onClick={() => onToggle(user)}
      disabled={isSelf || busy}
      className={`relative inline-flex h-5 w-9 shrink-0 rounded-full border-2 border-transparent transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-green-400 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:opacity-50 ${
        user.isActive ? "bg-primary" : "bg-gray-300"
      }`}
    >
      <span
        className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform duration-200 ${
          user.isActive ? "translate-x-4" : "translate-x-0"
        }`}
      />
    </button>
  );
};

const UserRow = ({ user, isSelf, busy, onToggle }) => (
  <tr>
    <td className="py-3 pr-4">
      <div className="flex items-center gap-3">
        <span
          aria-hidden="true"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gray-100 text-xs font-bold text-foreground/70"
        >
          {initials(user.name)}
        </span>
        <div>
          <p className="font-semibold text-foreground">{user.name}</p>
          <p className="text-xs text-muted">{user.email}</p>
        </div>
      </div>
    </td>
    <td className="py-3 pr-4">
      <RoleBadge role={user.role} />
    </td>
    <td className="py-3 pr-4 text-foreground/70">
      {formatShortDate(user.joinedAt) || "Unknown"}
    </td>
    <td className="py-3 pr-4">
      <span
        className={`flex items-center gap-1.5 text-sm font-semibold ${user.isActive ? "text-green-600" : "text-red-500"}`}
      >
        <span
          className={`inline-block h-2 w-2 rounded-full ${user.isActive ? "bg-green-500" : "bg-red-400"}`}
        />
        {user.isActive ? "Active" : "Suspended"}
      </span>
    </td>
    <td className="py-3">
      <div className="flex items-center gap-3">
        <Link
          to={`/admin/users?q=${encodeURIComponent(user.email)}`}
          aria-label={`Open ${user.name}`}
          className="text-muted hover:text-foreground"
        >
          <Eye aria-hidden="true" className="h-4 w-4" />
        </Link>
        <ActiveSwitch
          user={user}
          isSelf={isSelf}
          busy={busy}
          onToggle={onToggle}
        />
      </div>
    </td>
  </tr>
);

const UsersBody = ({
  users,
  list,
  actions,
  currentUserId,
  appliedSearch,
  onClearSearch,
}) => {
  if (list.error) {
    return (
      <div
        role="alert"
        className="flex flex-wrap items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
      >
        <AlertCircle aria-hidden="true" size={18} className="shrink-0" />
        <span className="flex-1">
          We couldn't load the users. Check your connection and try again.
        </span>
        <button
          type="button"
          onClick={list.reload}
          className="rounded-lg border border-red-300 bg-white px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100"
        >
          Try again
        </button>
      </div>
    );
  }
  if (!list.hasLoaded) return <UserRowsSkeleton />;
  if (users.length === 0) {
    return appliedSearch ? (
      <p className="py-8 text-center text-sm text-muted">
        No users match “{appliedSearch}”.{" "}
        <button
          type="button"
          onClick={onClearSearch}
          className="font-semibold text-primary hover:underline"
        >
          Clear search
        </button>
      </p>
    ) : (
      <p className="py-8 text-center text-sm text-muted">No users yet.</p>
    );
  }

  return (
    <div
      className={`overflow-x-auto transition-opacity ${list.loading ? "opacity-60" : ""}`}
    >
      <table aria-busy={list.loading} className="w-full min-w-[620px] text-sm">
        <thead>
          <tr className="border-b border-border/60">
            {["User", "Role", "Joined", "Status", "Actions"].map((col) => (
              <th
                key={col}
                scope="col"
                className="pb-2 text-left text-[11px] font-semibold uppercase tracking-wide text-muted"
              >
                {col}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-border/40">
          {users.map((user) => (
            <UserRow
              key={user.id}
              user={user}
              isSelf={
                currentUserId != null &&
                String(user.id) === String(currentUserId)
              }
              busy={actions.updatingUserId === user.id}
              onToggle={actions.toggleActive}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
};

const Pager = ({ pagination, count, onPrevious, onNext }) => {
  const first = (pagination.page - 1) * pagination.limit + 1;
  const last = first + count - 1;
  return (
    <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
      <p className="text-xs text-muted">
        Showing {first}–{last} of {pagination.total.toLocaleString("en-US")}{" "}
        users
      </p>
      {pagination.totalPages > 1 && (
        <div className="flex gap-2">
          <button
            type="button"
            onClick={onPrevious}
            disabled={pagination.page <= 1}
            className={PAGE_BUTTON}
          >
            Previous
          </button>
          <button
            type="button"
            onClick={onNext}
            disabled={pagination.page >= pagination.totalPages}
            className={PAGE_BUTTON}
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
};

/**
 * The newest users, searchable by name or email, a page at a time. Each
 * opens on the users page, and the switch saves their active state.
 */
const NewestUsersCard = ({
  list,
  actions,
  currentUserId,
  searchText,
  onSearchChange,
  onClearSearch,
}) => {
  const appliedSearch = list.filters.search.trim();
  const showPager = !list.error && list.hasLoaded && list.users.length > 0;

  return (
    <section
      aria-labelledby="newest-users-title"
      className="rounded-2xl bg-white p-5 shadow-sm"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2
          id="newest-users-title"
          className="text-base font-bold text-foreground"
        >
          Newest users
        </h2>
        <div className="flex flex-wrap items-center gap-3">
          <label className="flex items-center rounded-xl border border-border bg-white px-3 py-2">
            <Search
              aria-hidden="true"
              className="mr-2 h-4 w-4 shrink-0 text-muted"
            />
            <span className="sr-only">Search users</span>
            <input
              type="search"
              value={searchText}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Name or email"
              className="w-36 bg-transparent text-sm text-foreground placeholder:text-muted/60 focus:outline-none sm:w-44"
            />
          </label>
          <Link
            to="/admin/users"
            className="text-sm font-semibold text-primary hover:underline"
          >
            Manage all users
          </Link>
        </div>
      </div>

      {actions.error && (
        <p
          role="alert"
          className="mb-3 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700"
        >
          {actions.error}
        </p>
      )}
      {actions.success && (
        <p
          role="status"
          className="mb-3 rounded-xl border border-green-200 bg-green-50 p-3 text-sm text-green-700"
        >
          {actions.success}
        </p>
      )}

      <UsersBody
        users={list.users}
        list={list}
        actions={actions}
        currentUserId={currentUserId}
        appliedSearch={appliedSearch}
        onClearSearch={onClearSearch}
      />

      {showPager && (
        <Pager
          pagination={list.pagination}
          count={list.users.length}
          onPrevious={list.previousPage}
          onNext={list.nextPage}
        />
      )}
    </section>
  );
};

export default NewestUsersCard;
