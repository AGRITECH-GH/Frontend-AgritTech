import { useState, useRef, useEffect, useCallback } from "react";
import { useNavigate, NavLink, Link } from "react-router-dom";
import { Search, User, Menu, X, ChevronDown, LogOut } from "lucide-react";
import logo from "@/assets/logo.svg";
import { useAuth } from "@/context/useAuth";
import { toNavbarUser } from "@/lib/navbarUser";
import NotificationCenter from "@/components/ui/NotificationCenter";
import { logger } from "@/lib/logger";


const defaultNavLinks = [
  { label: "Dashboard", to: "/farmer/dashboard" },
  { label: "Ledger", to: "/farmer/ledger" },
  { label: "My Proposals", to: "/farmer/proposals" },
  { label: "Inventory", to: "/farmer/inventory" },
];

/**
 * DashboardNavbar – top navigation for authenticated/dashboard views.
 * Extends the landing Navbar's visual style while providing search,
 * app-level links and user controls relevant to logged-in farmers.
 * Shows the signed-in user from useAuth. A link stays highlighted on its
 * section's sub-pages, e.g. Inventory on /farmer/inventory/add-product.
 *
 * @param {{ navLinks?: { label: string, to: string }[], showSearch?: boolean, searchPlaceholder?: string }} props
 */
const DashboardNavbar = ({
  navLinks = defaultNavLinks,
  showSearch = true,
  searchPlaceholder = "Search for crops, livestock, or farm supplies...",
}) => {
  const navigate = useNavigate();
  const { user: authUser, logout } = useAuth();
  const user = toNavbarUser(authUser);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchValue, setSearchValue] = useState("");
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

  const handleSearch = (e) => {
    e.preventDefault();
    const query = searchValue.trim();
    if (!query) {
      navigate("/marketplace");
      setMobileOpen(false);
      return;
    }

    const params = new URLSearchParams({ search: query });
    navigate(`/marketplace?${params.toString()}`);
    setMobileOpen(false);
  };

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

  const handleViewProfile = () => {
    setProfileMenuOpen(false);
    navigate("/profile");
  };

  return (
    <header className="sticky top-0 z-50 border-b border-border/60 bg-white/95 backdrop-blur">
      <div className="container flex h-16 items-center gap-2 sm:gap-4">
        {/* Logo */}
        <Link
          to="/farmer/dashboard"
          className="flex shrink-0 items-center gap-1.5 text-base font-semibold text-foreground"
        >
          <img src={logo} alt="FarmBridge logo" className="h-6 w-6" />
          <span>
            Farm<span className="text-green-600">Bridge</span>
          </span>
        </Link>

        {/* Search */}
        {showSearch && (
          <form
            onSubmit={handleSearch}
            className="hidden w-96 items-center rounded-xl border border-border bg-surface px-3 py-2 sm:flex ml-16"
          >
            <Search className="mr-2 h-4 w-4 shrink-0 text-muted" />
            <input
              type="search"
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              placeholder={searchPlaceholder}
              aria-label="Search marketplace"
              className="w-full bg-transparent text-sm text-foreground placeholder:text-muted/60 focus:outline-none"
            />
          </form>
        )}

        {/* Spacer – pushes nav links to the right */}
        <div className="flex-1" />

        {/* Desktop nav links - right aligned */}
        <nav className="hidden items-center gap-6 md:flex">
          {navLinks.map(({ label, to }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `text-sm font-medium transition-colors hover:text-primary ${isActive
                  ? "border-b-2 border-primary pb-0.5 text-primary"
                  : "text-foreground/70"
                }`
              }
            >
              {label}
            </NavLink>
          ))}
        </nav>

        {/* Right controls */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-3">
          {/* Notification bell */}
          <NotificationCenter />
          {/* Avatar + User menu */}
          <div className="relative" ref={profileMenuRef}>
            <button
              type="button"
              onClick={() => setProfileMenuOpen((v) => !v)}
              className="flex items-center gap-2 rounded-full pr-2 transition-opacity hover:opacity-80"
              aria-label="Profile menu"
              aria-haspopup="menu"
              aria-expanded={profileMenuOpen}
            >
              <div className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full bg-amber-100 text-foreground transition-opacity">
                {user?.avatarUrl ? (
                  <img
                    src={user.avatarUrl}
                    alt={user.name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <User className="h-5 w-5" />
                )}
              </div>
              {user?.name && (
                <span className="hidden sm:block max-w-[120px] truncate text-sm font-medium text-foreground">
                  {user.name}
                </span>
              )}
              <ChevronDown
                className={`h-4 w-4 text-muted transition-transform ${profileMenuOpen ? "rotate-180" : ""
                  }`}
              />
            </button>

            {profileMenuOpen && (
              <div
                className="absolute right-0 top-full z-50 mt-2 w-44 rounded-xl border border-border/70 bg-white p-1.5 shadow-lg"
                role="menu"
                aria-label="Profile actions"
              >
                <button
                  type="button"
                  onClick={handleViewProfile}
                  className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm font-medium text-foreground transition-colors hover:bg-surface"
                  role="menuitem"
                >
                  <User className="h-4 w-4" />
                  View Profile
                </button>
                <Link
                  to="/orders"
                  onClick={() => setProfileMenuOpen(false)}
                  className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm font-medium text-foreground transition-colors hover:bg-surface"
                  role="menuitem"
                >
                  <Search className="h-4 w-4" />
                  My Orders
                </Link>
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

          {/* Mobile hamburger */}
          <button
            type="button"
            className="rounded-full border border-border/70 bg-white p-2 text-foreground shadow-sm md:hidden"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle menu"
          >
            {mobileOpen ? (
              <X className="h-4 w-4" />
            ) : (
              <Menu className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile search + nav */}
      {mobileOpen && (
        <div className="border-t border-border/60 bg-white px-4 pb-4 pt-3 md:hidden">
          <nav className="flex flex-col gap-3">
            {navLinks.map(({ label, to }) => (
              <NavLink
                key={to}
                to={to}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `text-sm font-medium ${isActive ? "text-primary" : "text-foreground/70"
                  }`
                }
              >
                {label}
              </NavLink>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
};

export default DashboardNavbar;
