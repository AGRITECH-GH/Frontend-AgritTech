import { useState } from "react";
import { formatJoinedDate } from "@/lib/adminUsers";
import { ActiveBadge, RoleBadge, VerifiedBadge } from "./UserBadges";
import UserRowActions from "./UserRowActions";

const COLUMNS = ["Name", "Email", "Role", "Status", "Verified", "Joined", "Actions"];

/** The users on this page, with per-row actions. Holds which row is confirming a delete. */
const UsersTable = ({ users, updatingUserId, deletingUserId, onEdit, onToggleActive, onDelete }) => {
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  const confirmDelete = (user) => {
    setConfirmDeleteId(null);
    onDelete(user);
  };

  return (
    <div className="overflow-x-auto rounded-2xl border border-border/60 bg-white shadow-sm">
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
            users.map((user) => (
              <tr key={user.id} className="border-b border-border/50 hover:bg-surface/30">
                <td className="px-4 py-3 font-medium text-foreground">{user.name}</td>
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
                    isConfirmingDelete={confirmDeleteId === user.id}
                    isUpdating={updatingUserId === user.id}
                    isDeleting={deletingUserId === user.id}
                    onEdit={() => onEdit(user)}
                    onToggleActive={() => onToggleActive(user)}
                    onAskDelete={() => setConfirmDeleteId(user.id)}
                    onConfirmDelete={() => confirmDelete(user)}
                    onCancelDelete={() => setConfirmDeleteId(null)}
                  />
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
};

export default UsersTable;
