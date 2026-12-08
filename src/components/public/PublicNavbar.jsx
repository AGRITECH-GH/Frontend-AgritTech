import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { motion } from "framer-motion";
import { Menu, X } from "lucide-react";
import logo from "@/assets/logo.svg";
import { transition } from "@/motionConfig";

const PUBLIC_NAV_LINKS = [
  { label: "Features", to: "/features" },
  { label: "Pricing", to: "/pricing" },
  { label: "Support", to: "/support" },
];

const navLinkClass = (size) => ({ isActive }) =>
  [
    `${size} font-medium transition-colors hover:text-foreground`,
    isActive ? "text-foreground" : "text-muted",
  ].join(" ");

/** The slim top bar on public pages, with a collapsible mobile menu. */
export default function PublicNavbar({ loginPath = "/login" }) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <nav className="bg-white border-b border-border sticky top-0 z-50">
      <div className="container flex h-12 items-center justify-between md:h-14">
        {/* Logo */}
        <Link
          to="/"
          className="flex items-center gap-1.5 text-base font-semibold text-foreground"
        >
          <img src={logo} alt="FarmBridge logo" className="h-6 w-6 shrink-0" />
          <span>FarmBridge</span>
        </Link>

        {/* Desktop: nav links + Sign In */}
        <div className="hidden md:flex items-center gap-8">
          <div className="flex items-center gap-8">
            {PUBLIC_NAV_LINKS.map(({ label, to }) => (
              <NavLink key={to} to={to} className={navLinkClass("text-base")}>
                {label}
              </NavLink>
            ))}
          </div>
          <Link
            to={loginPath}
            className="text-sm font-bold px-5 py-2 rounded-full bg-green-100 text-gray-900 hover:bg-green-200 transition-colors"
          >
            Sign In
          </Link>
        </div>

        {/* Mobile toggle */}
        <button
          type="button"
          className="rounded-full border border-border/70 bg-white p-2 text-foreground shadow-sm md:hidden"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-label="Toggle navigation menu"
          aria-expanded={menuOpen}
          aria-controls="public-mobile-menu"
        >
          {menuOpen ? (
            <X className="h-5 w-5" />
          ) : (
            <Menu className="h-5 w-5" />
          )}
        </button>
      </div>

      {/* Mobile menu: inert while closed so its links can't be tabbed to. */}
      <motion.div
        id="public-mobile-menu"
        initial={false}
        animate={menuOpen ? "open" : "closed"}
        variants={{
          open: { height: "auto", opacity: 1 },
          closed: { height: 0, opacity: 0 },
        }}
        transition={transition}
        inert={!menuOpen}
        className="overflow-hidden border-t border-border/60 bg-white md:hidden"
      >
        <div className="container flex flex-col gap-4 py-4">
          {PUBLIC_NAV_LINKS.map(({ label, to }) => (
            <NavLink key={to} to={to} className={navLinkClass("text-sm")}>
              {label}
            </NavLink>
          ))}
          <Link
            to={loginPath}
            className="mt-2 text-sm font-bold px-5 py-2 rounded-full bg-green-100 text-center text-gray-900 hover:bg-green-200 transition-colors"
          >
            Sign In
          </Link>
        </div>
      </motion.div>
    </nav>
  );
}
