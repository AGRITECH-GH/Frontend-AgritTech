import { NavLink } from "react-router-dom";

/** The section links, from large screens up. */
export default function DesktopNavLinks({ links }) {
  return (
    <nav aria-label="Main" className="hidden items-center gap-6 lg:flex">
      {links.map(({ label, to }) => (
        <NavLink
          key={to}
          to={to}
          className={({ isActive }) =>
            `whitespace-nowrap text-sm font-medium transition-colors hover:text-primary ${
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
