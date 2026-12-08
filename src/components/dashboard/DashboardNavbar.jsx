import { useEffect, useId, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, X } from "lucide-react";
import logo from "@/assets/logo.svg";
import AccountMenu from "@/components/account/AccountMenu";
import NotificationCenter from "@/components/ui/NotificationCenter";
import DashboardSearch from "./navbar/DashboardSearch";
import DesktopNavLinks from "./navbar/DesktopNavLinks";
import MobileNavMenu from "./navbar/MobileNavMenu";
import { FARMER_NAV_LINKS } from "./navbar/navLinks";

/**
 * The top bar on the farmer's pages: marketplace search, section links,
 * notifications and the account menu. Below large screens the links (and,
 * on phones, the search) move into a menu. A link stays highlighted on its
 * section's sub-pages, e.g. Inventory on /farmer/inventory/add-product.
 *
 * @param {{ navLinks?: { label: string, to: string }[], showSearch?: boolean, searchPlaceholder?: string }} props
 */
const DashboardNavbar = ({
  navLinks = FARMER_NAV_LINKS,
  showSearch = true,
  searchPlaceholder = "Search the marketplace…",
}) => {
  const { pathname } = useLocation();
  const menuId = useId();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openedOn, setOpenedOn] = useState(pathname);
  const closeMobile = () => setMobileOpen(false);

  // Going to another page, however it happens, closes the menu.
  if (openedOn !== pathname) {
    setOpenedOn(pathname);
    setMobileOpen(false);
  }

  useEffect(() => {
    if (!mobileOpen) return undefined;
    const handleEscape = (event) => {
      if (event.key === "Escape") setMobileOpen(false);
    };
    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [mobileOpen]);

  return (
    <header className="sticky top-0 z-50 border-b border-border/60 bg-white/95 backdrop-blur">
      <div className="container flex h-16 items-center gap-2 sm:gap-4">
        <Link
          to="/farmer/dashboard"
          className="flex shrink-0 items-center gap-1.5 text-base font-semibold text-foreground"
        >
          <img src={logo} alt="" className="h-6 w-6" />
          <span>
            Farm<span className="text-green-600">Bridge</span>
          </span>
        </Link>

        {showSearch && (
          <DashboardSearch
            placeholder={searchPlaceholder}
            className="hidden min-w-0 max-w-md flex-1 sm:flex lg:ml-4"
          />
        )}

        <div className="ml-auto flex shrink-0 items-center gap-2 sm:gap-4 lg:gap-6">
          <DesktopNavLinks links={navLinks} />

          <div className="flex items-center gap-1.5 sm:gap-3">
            <NotificationCenter />
            <AccountMenu tone="light" />
            <button
              type="button"
              className="rounded-full border border-border/70 bg-white p-2 text-foreground shadow-sm lg:hidden"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label="Menu"
              aria-expanded={mobileOpen}
              aria-controls={menuId}
            >
              {mobileOpen ? (
                <X className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Menu className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </div>

      {mobileOpen && (
        <MobileNavMenu
          id={menuId}
          links={navLinks}
          showSearch={showSearch}
          searchPlaceholder={searchPlaceholder}
          onNavigate={closeMobile}
        />
      )}
    </header>
  );
};

export default DashboardNavbar;
