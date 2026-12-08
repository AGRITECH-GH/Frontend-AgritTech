import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ChevronDown, LogOut, Search, User } from "lucide-react";
import { useAuth } from "@/context/useAuth";
import { useDropdownMenu } from "@/hooks/useDropdownMenu";
import { logger } from "@/lib/logger";
import { toNavbarUser } from "@/lib/navbarUser";

const ITEM_CLASS =
  "flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm font-medium text-foreground transition-colors hover:bg-surface";

/** The avatar button and its menu: profile, orders, log out. */
export default function ProfileMenu() {
  const navigate = useNavigate();
  const { user: authUser, logout } = useAuth();
  const user = toNavbarUser(authUser);
  const { open, ref, toggle, close } = useDropdownMenu({ closeOnEscape: true });
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const viewProfile = () => {
    close();
    navigate("/profile");
  };

  const logOut = async () => {
    setIsLoggingOut(true);
    close();
    try {
      await logout();
    } catch (error) {
      logger.error("Logout error:", error);
    } finally {
      setIsLoggingOut(false);
    }
    navigate("/login", { replace: true });
  };

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={toggle}
        className="flex items-center gap-2 rounded-full pr-2 transition-opacity hover:opacity-80"
        aria-label="Profile menu"
        aria-haspopup="menu"
        aria-expanded={open}
      >
        <div className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full bg-amber-100 text-foreground transition-opacity">
          {user.avatarUrl ? (
            <img src={user.avatarUrl} alt={user.name} className="h-full w-full object-cover" />
          ) : (
            <User className="h-5 w-5" />
          )}
        </div>
        <span className="hidden sm:block max-w-[120px] truncate text-sm font-medium text-foreground">{user.name}</span>
        <ChevronDown className={`h-4 w-4 text-muted transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <div
          className="absolute right-0 top-full z-50 mt-2 w-44 rounded-xl border border-border/70 bg-white p-1.5 shadow-lg"
          role="menu"
          aria-label="Profile actions"
        >
          <button type="button" onClick={viewProfile} className={ITEM_CLASS} role="menuitem">
            <User className="h-4 w-4" />
            View Profile
          </button>
          <Link to="/orders" onClick={close} className={ITEM_CLASS} role="menuitem">
            <Search className="h-4 w-4" />
            My Orders
          </Link>
          <button
            type="button"
            onClick={logOut}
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
  );
}
