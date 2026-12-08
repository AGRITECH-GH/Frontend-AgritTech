import { useState } from "react";
import { Link } from "react-router-dom";
import { Menu, X } from "lucide-react";
import logo from "@/assets/logo.svg";
import NotificationCenter from "@/components/ui/NotificationCenter";
import DashboardSearch from "./navbar/DashboardSearch";
import DesktopNavLinks from "./navbar/DesktopNavLinks";
import MobileNavMenu from "./navbar/MobileNavMenu";
import ProfileMenu from "./navbar/ProfileMenu";
import { FARMER_NAV_LINKS } from "./navbar/navLinks";

/**
 * The top bar on the farmer's pages: marketplace search, section links,
 * notifications and the profile menu. A link stays highlighted on its
 * section's sub-pages, e.g. Inventory on /farmer/inventory/add-product.
 *
 * @param {{ navLinks?: { label: string, to: string }[], showSearch?: boolean, searchPlaceholder?: string }} props
 */
const DashboardNavbar = ({
  navLinks = FARMER_NAV_LINKS,
  showSearch = true,
  searchPlaceholder = "Search for crops, livestock, or farm supplies...",
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const closeMobile = () => setMobileOpen(false);

  return (
    <header className="sticky top-0 z-50 border-b border-border/60 bg-white/95 backdrop-blur">
      <div className="container flex h-16 items-center gap-2 sm:gap-4">
        <Link to="/farmer/dashboard" className="flex shrink-0 items-center gap-1.5 text-base font-semibold text-foreground">
          <img src={logo} alt="FarmBridge logo" className="h-6 w-6" />
          <span>
            Farm<span className="text-green-600">Bridge</span>
          </span>
        </Link>

        {showSearch && <DashboardSearch placeholder={searchPlaceholder} onSearched={closeMobile} />}

        <div className="flex-1" />

        <DesktopNavLinks links={navLinks} />

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-3">
          <NotificationCenter />
          <ProfileMenu />
          <button
            type="button"
            className="rounded-full border border-border/70 bg-white p-2 text-foreground shadow-sm md:hidden"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {mobileOpen && <MobileNavMenu links={navLinks} onNavigate={closeMobile} />}
    </header>
  );
};

export default DashboardNavbar;
