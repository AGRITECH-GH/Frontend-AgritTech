import { AlertCircle } from "lucide-react";
import { UserRowsSkeleton } from "@/components/admin/AdminDashboardSkeleton";
import NewestUserRow from "@/components/admin/newest-users/NewestUserRow";

/** The users table, or why there's none: an error, the first load, no matches, or no users. */
const NewestUsersBody = ({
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
            <NewestUserRow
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

export default NewestUsersBody;
