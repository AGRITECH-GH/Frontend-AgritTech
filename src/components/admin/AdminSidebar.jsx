import { useState, useRef, useEffect, useCallback } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  ListChecks,
  ShieldCheck,
  Users,
  BarChart2,
  ShieldAlert,
  ClipboardCheck,
  Settings,
  Undo2,
  Menu,
  X,
  LogOut,
  ChevronDown,
} from "lucide-react";
import logo from "@/assets/logo.svg";
import { useAuth } from "@/context/useAuth";
import { useWaitingCount } from "@/hooks/useWaitingCount";
import { adminService } from "@/lib";
import { REVIEWS_CHANGED_EVENT } from "@/lib/listingReviews";
import { logger } from "@/lib/logger";
import { REFUNDS_CHANGED_EVENT } from "@/lib/refunds";
import { toSidebarAdmin } from "@/lib/sidebarAdmin";


const navItems = [
  {
    label: "Dashboard Overview",
    to: "/admin/dashboard",
    icon: LayoutDashboard,
  },
  { label: "KYC Reviews", to: "/admin/kyc", icon: ShieldCheck },
  { label: "Listing Reviews", to: "/admin/listing-reviews", icon: ClipboardCheck },
  { label: "Active Listings", to: "/admin/listings", icon: ListChecks },
  { label: "User Management", to: "/admin/users", icon: Users },
  { label: "Disputes", to: "/admin/disputes", icon: ShieldAlert },
  { label: "Refunds", to: "/admin/refunds", icon: Undo2 },
  { label: "Revenue Reports", to: "/admin/revenue", icon: BarChart2 },
  { label: "System Settings", to: "/admin/settings", icon: Settings },
];

/**
 * AdminSidebar – collapsible left sidebar for the admin portal.
 *
 * Shows the signed-in admin from the auth context.
 */
const countRefundsOwed = async () =>
  (await adminService.getRefunds({ status: "OWED", page: 1, limit: 1 })).owed.count;

const countListingsToReview = async () =>
  (await adminService.getListingsToReview({ page: 1, limit: 1 })).pagination.total;

const WaitingCount = ({ count }) => (
  <span className="ml-auto rounded-full bg-red-600 px-2 py-0.5 text-xs font-semibold text-white">
    {count}{" "}
    <span className="sr-only">waiting</span>
  </span>
);

const AdminNavContent = ({ admin, waiting, onNavigate }) => {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const profileMenuRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        profileMenuRef.current &&
        !profileMenuRef.current.contains(event.target)
      ) {
        setProfileMenuOpen(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setProfileMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const handleLogout = useCallback(async () => {
    setIsLoggingOut(true);
    setProfileMenuOpen(false);

    try {

      await logout();

      navigate("/login", { replace: true });
    } catch (error) {
      logger.error("Logout error:", error);
      navigate("/login", { replace: true });
    } finally {
      setIsLoggingOut(false);
    }
  }, [logout, navigate]);

  return (
    <div className="flex h-full flex-col">
      {/* Logo */}
      <button
        type="button"
        onClick={() => {
          navigate("/admin/dashboard");
          onNavigate();
        }}
        className="flex items-center gap-2 px-5 py-5 text-base font-bold text-primary"
      >
        <img src={logo} alt="FarmBridge" className="h-6 w-6" />
        <span>FarmBridge</span>
      </button>

      {/* Nav links */}
      <nav className="flex-1 px-3 py-2">
        {navItems.map(({ label, to, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            onClick={onNavigate}
            className={({ isActive }) =>
              `mb-1 flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium transition-colors ${
                isActive
                  ? "bg-primary/10 text-primary"
                  : "text-foreground/70 hover:bg-surface hover:text-foreground"
              }`
            }
          >
            <Icon className="h-4 w-4 shrink-0" />
            {label}{" "}
            {waiting[to] > 0 && <WaitingCount count={waiting[to]} />}
          </NavLink>
        ))}
      </nav>

      {/* Admin profile */}
      <div className="border-t border-border/60 px-5 py-4">
        <div className="relative" ref={profileMenuRef}>
          <button
            type="button"
            onClick={() => setProfileMenuOpen((value) => !value)}
            className="flex w-full items-center gap-3 rounded-lg px-0 py-1 transition-colors hover:bg-surface"
            aria-label="Profile menu"
            aria-haspopup="menu"
            aria-expanded={profileMenuOpen}
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-green-100 text-xs font-bold text-primary">
              {admin?.name?.charAt(0).toUpperCase() || "A"}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-foreground">
                {admin?.name}
              </p>
              <p className="truncate text-xs text-muted">{admin?.email}</p>
            </div>
            <ChevronDown
              className={`h-4 w-4 shrink-0 text-muted transition-transform ${
                profileMenuOpen ? "rotate-180" : ""
              }`}
            />
          </button>

          {profileMenuOpen && (
            <div
              className="absolute bottom-full left-0 right-0 z-50 mb-2 w-full rounded-xl border border-border/70 bg-white p-1.5 shadow-lg"
              role="menu"
              aria-label="Profile actions"
            >
              <button
                type="button"
                onClick={handleLogout}
                disabled={isLoggingOut}
                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm font-medium text-red-600 transition-colors hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-70"
                role="menuitem"
              >
                <LogOut className="h-4 w-4" />
                {isLoggingOut ? "Logging out..." : "Log out"}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const AdminSidebar = () => {
  const { user } = useAuth();
  const admin = toSidebarAdmin(user);
  const waiting = {
    "/admin/refunds": useWaitingCount(countRefundsOwed, REFUNDS_CHANGED_EVENT),
    "/admin/listing-reviews": useWaitingCount(countListingsToReview, REVIEWS_CHANGED_EVENT),
  };
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden h-screen w-60 shrink-0 flex-col overflow-y-auto overflow-x-hidden border-r border-border/60 bg-white lg:flex">
        <AdminNavContent admin={admin} waiting={waiting} onNavigate={() => {}} />
      </aside>

      {/* Mobile hamburger */}
      <button
        type="button"
        onClick={() => setMobileOpen(true)}
        className="fixed left-4 top-4 z-40 flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-white shadow-sm lg:hidden"
        aria-label="Open menu"
      >
        <Menu className="h-5 w-5 text-foreground" />
      </button>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/30 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Mobile drawer */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-60 flex-col overflow-hidden border-r border-border/60 bg-white transition-transform duration-300 lg:hidden ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="absolute right-3 top-3 rounded-full p-1 text-muted hover:bg-surface"
          aria-label="Close menu"
        >
          <X className="h-4 w-4" />
        </button>
        <AdminNavContent
          admin={admin}
          waiting={waiting}
          onNavigate={() => setMobileOpen(false)}
        />
      </aside>
    </>
  );
};

export default AdminSidebar;
