import { Link } from "react-router-dom";
import { Search } from "lucide-react";
import NewestUsersBody from "@/components/admin/newest-users/NewestUsersBody";
import NewestUsersPager from "@/components/admin/newest-users/NewestUsersPager";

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

      <NewestUsersBody
        users={list.users}
        list={list}
        actions={actions}
        currentUserId={currentUserId}
        appliedSearch={appliedSearch}
        onClearSearch={onClearSearch}
      />

      {showPager && (
        <NewestUsersPager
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
