import { useState } from "react";
import { formatJoinedDate } from "@/lib/adminUsers";
import { ActiveBadge, RoleBadge, VerifiedBadge } from "./UserBadges";
import UserRowActions from "./UserRowActions";

const COLUMNS = ["Name", "Email", "Role", "Status", "Email verified", "Joined", "Actions"];

/**
 * The users on this page, with per-row actions. Holds which row is
 * confirming a disable or delete. Dims while a new page is loading.
 */
const UsersTable = ({
  users,
  currentUserId,
  loading,
  updatingUserId,
  deletingUserId,
  onEdit,
  onToggleActive,
  onDelete,
}) => {
  const [confirming, setConfirming] = useState(null);

  const confirm = (user) => {
    const action = confirming.action;
    setConfirming(null);
    if (action === "delete") onDelete(user);
    else onToggleActive(user);
  };

  return (
    <div
      aria-busy={loading}
      className={`overflow-x-auto rounded-2xl border border-border/60 bg-white shadow-sm transition-opacity ${
        loading ? "opacity-60" : ""
      }`}
    >
      <table className="w-full min-w-[900px] text-sm">
        <thead className="border-b border-border bg-surface/60">
          <tr>
            {COLUMNS.map((column) => (
              <th key={column} className="px-4 py-3 text-left font-medium text-foreground">
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {users.length === 0 ? (
            <tr>
              <td colSpan={COLUMNS.length} className="px-4 py-10 text-center text-muted">
                No users found.
              </td>
            </tr>
          ) : (
            users.map((user) => {
              const isSelf = Boolean(currentUserId) && user.id === currentUserId;
              return (
                <tr key={user.id} className="border-b border-border/50 hover:bg-surface/30">
                  <td className="px-4 py-3 font-medium text-foreground">
                    {user.name}
                    {isSelf && (
                      <span className="ml-2 rounded-full bg-surface px-2 py-0.5 text-xs font-medium text-muted">
                        You
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-foreground/80">{user.email}</td>
                  <td className="px-4 py-3">
                    <RoleBadge role={user.role} />
                  </td>
                  <td className="px-4 py-3">
                    <ActiveBadge isActive={user.isActive} />
                  </td>
                  <td className="px-4 py-3">
                    <VerifiedBadge isVerified={user.isVerified} />
                  </td>
                  <td className="px-4 py-3 text-foreground/80">{formatJoinedDate(user.joinedAt)}</td>
                  <td className="px-4 py-3">
                    <UserRowActions
                      user={user}
                      isSelf={isSelf}
                      confirming={confirming?.id === user.id ? confirming.action : null}
                      isUpdating={updatingUserId === user.id}
                      isDeleting={deletingUserId === user.id}
                      onEdit={() => onEdit(user)}
                      onEnable={() => onToggleActive(user)}
                      onAsk={(action) => setConfirming({ id: user.id, action })}
                      onConfirm={() => confirm(user)}
                      onCancel={() => setConfirming(null)}
                    />
                  </td>
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
};

export default UsersTable;
