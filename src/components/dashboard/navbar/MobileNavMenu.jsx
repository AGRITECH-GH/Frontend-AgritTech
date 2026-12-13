import { NavLink } from "react-router-dom";
import DashboardSearch from "./DashboardSearch";

/** Below large screens: the search (on phones) and the section links. */
export default function MobileNavMenu({ id, links, showSearch, searchPlaceholder, onNavigate }) {
  return (
    <div id={id} className="border-t border-border/60 bg-white px-4 pb-4 pt-3 lg:hidden">
      {showSearch && (
        <DashboardSearch placeholder={searchPlaceholder} onSearched={onNavigate} className="mb-3 flex sm:hidden" />
      )}
      <nav aria-label="Main" className="flex flex-col gap-1">
        {links.map(({ label, to }) => (
          <NavLink
            key={to}
            to={to}
            onClick={onNavigate}
            className={({ isActive }) =>
              `rounded-lg px-2 py-2 text-sm font-medium ${isActive ? "bg-primary/5 text-primary" : "text-foreground/70 hover:bg-surface"}`
            }
          >
            {label}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
