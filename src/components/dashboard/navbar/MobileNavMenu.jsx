import { NavLink } from "react-router-dom";

export default function MobileNavMenu({ links, onNavigate }) {
  return (
    <div className="border-t border-border/60 bg-white px-4 pb-4 pt-3 md:hidden">
      <nav className="flex flex-col gap-3">
        {links.map(({ label, to }) => (
          <NavLink
            key={to}
            to={to}
            onClick={onNavigate}
            className={({ isActive }) => `text-sm font-medium ${isActive ? "text-primary" : "text-foreground/70"}`}
          >
            {label}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
