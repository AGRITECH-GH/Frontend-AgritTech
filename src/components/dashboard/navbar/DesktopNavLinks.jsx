import { NavLink } from "react-router-dom";

export default function DesktopNavLinks({ links }) {
  return (
    <nav className="hidden items-center gap-6 md:flex">
      {links.map(({ label, to }) => (
        <NavLink
          key={to}
          to={to}
          className={({ isActive }) =>
            `text-sm font-medium transition-colors hover:text-primary ${
              isActive ? "border-b-2 border-primary pb-0.5 text-primary" : "text-foreground/70"
            }`
          }
        >
          {label}
        </NavLink>
      ))}
    </nav>
  );
}
