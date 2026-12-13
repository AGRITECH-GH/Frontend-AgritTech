import { Link } from "react-router-dom";
import { Eye } from "lucide-react";
import { RoleBadge } from "@/components/admin/users/UserBadges";
import ActiveSwitch from "@/components/admin/newest-users/ActiveSwitch";
import { formatShortDate } from "@/lib/farmerDashboard";

const initials = (name) =>
  name
    .split(" ")
    .slice(0, 2)
    .map((n) => n[0])
    .join("")
    .toUpperCase();

/** One user: who they are, their role, when they joined, their status, and the way to open or switch them. */
const NewestUserRow = ({ user, isSelf, busy, onToggle }) => (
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

export default NewestUserRow;
