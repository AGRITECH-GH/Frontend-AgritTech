import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ChevronDown, LayoutDashboard, LogOut, MessageSquare, Package, User } from "lucide-react";
import { useAuth } from "@/context/useAuth";
import { useDropdownMenu } from "@/hooks/useDropdownMenu";
import { toAccountUser } from "@/lib/navbarUser";
import { getHomePath } from "@/lib/roleHome";
import UserAvatar from "./UserAvatar";

const TONES = {
  dark: {
    trigger: "gap-2 px-2 py-1 hover:bg-white/10 focus-visible:ring-white/60",
    avatar: "h-8 w-8 bg-green-400 text-sm text-[#1c3d1c]",
    name: "hidden max-w-[100px] text-white md:block",
    chevron: "hidden h-3.5 w-3.5 text-white/70 md:block",
  },
  light: {
    trigger: "gap-2 pr-2 hover:opacity-80 focus-visible:ring-primary/40",
    avatar: "h-10 w-10 bg-amber-100 text-base text-foreground",
    name: "hidden max-w-[120px] text-foreground sm:block",
    chevron: "h-4 w-4 text-muted",
  },
};

const ITEM_CLASS =
  "flex w-full items-center gap-2 px-4 py-2.5 text-left text-sm text-foreground transition-colors hover:bg-[#f5f6f1] focus-visible:bg-[#f5f6f1] focus-visible:outline-none";

/**
 * The signed-in person's menu, the same in both navbars: their dashboard
 * (for anyone who isn't a buyer, when asked), profile, orders, messages,
 * and logging out.
 */
export default function AccountMenu({ tone = "light", showDashboardLink = false }) {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const account = toAccountUser(user);
  const { open, ref, triggerRef, menuId, toggle, close } = useDropdownMenu();
  const [loggingOut, setLoggingOut] = useState(false);
  const styles = TONES[tone];
  const role = String(user?.role || "").toUpperCase();

  const links = [
    ...(showDashboardLink && role && role !== "BUYER"
      ? [{ to: getHomePath(role), label: "Your dashboard", Icon: LayoutDashboard }]
      : []),
    { to: "/profile", label: "Your profile", Icon: User },
    { to: "/orders", label: "Your orders", Icon: Package },
    { to: "/messages", label: "Messages", Icon: MessageSquare },
  ];

  const logOut = async () => {
    setLoggingOut(true);
    try {
      await logout();
    } finally {
      navigate("/login", { replace: true });
    }
  };

  return (
    <div className="relative" ref={ref}>
      <button
        ref={triggerRef}
        type="button"
        onClick={toggle}
        aria-label={`Account menu for ${account.name}`}
        aria-expanded={open}
        aria-controls={menuId}
        className={`flex items-center rounded-full transition focus-visible:outline-none focus-visible:ring-2 ${styles.trigger}`}
      >
        <UserAvatar account={account} className={styles.avatar} />
        <span className={`truncate text-sm font-medium ${styles.name}`}>{account.name}</span>
        <ChevronDown className={`transition-transform ${styles.chevron} ${open ? "rotate-180" : ""}`} aria-hidden="true" />
      </button>

      {open && (
        <div
          id={menuId}
          className="absolute right-0 top-full z-50 mt-2 w-56 overflow-hidden rounded-xl border border-border/60 bg-white shadow-lg"
        >
          <div className="border-b border-border/40 px-4 py-3">
            <p className="truncate text-sm font-semibold text-foreground">{account.name}</p>
            {account.email && <p className="truncate text-xs text-muted">{account.email}</p>}
          </div>
          <ul>
            {links.map(({ to, label, Icon }) => (
              <li key={to}>
                <Link to={to} onClick={close} className={ITEM_CLASS}>
                  <Icon className="h-4 w-4 text-muted" aria-hidden="true" />
                  {label}
                </Link>
              </li>
            ))}
            <li className="border-t border-border/40">
              <button
                type="button"
                onClick={logOut}
                disabled={loggingOut}
                className="flex w-full items-center gap-2 px-4 py-2.5 text-left text-sm text-red-600 transition-colors hover:bg-red-50 focus-visible:bg-red-50 focus-visible:outline-none disabled:opacity-70"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                {loggingOut ? "Logging out…" : "Log out"}
              </button>
            </li>
          </ul>
        </div>
      )}
    </div>
  );
}
