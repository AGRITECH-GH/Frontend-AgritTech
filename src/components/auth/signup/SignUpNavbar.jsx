import { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Menu, X } from "lucide-react";
import logo from "@/assets/logo.svg";
import { transition } from "@/motionConfig";

const NAV_LABELS = ["Features", "Pricing", "Support"];

/** The slim top bar on the sign-up page, with a collapsible mobile menu. */
export default function SignUpNavbar({ loginPath }) {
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
            {NAV_LABELS.map((label) => (
              <span
                key={label}
                className="text-base font-medium text-muted"
              >
                {label}
              </span>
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
          className="rounded-full border border-border/70 bg-white p-2 text-foreground shadow-sm md:hidden"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-label="Toggle navigation menu"
          aria-expanded={menuOpen}
        >
          {menuOpen ? (
            <X className="h-5 w-5" />
          ) : (
            <Menu className="h-5 w-5" />
          )}
        </button>
      </div>

      {/* Mobile menu */}
      <motion.div
        initial={false}
        animate={menuOpen ? "open" : "closed"}
        variants={{
          open: { height: "auto", opacity: 1 },
          closed: { height: 0, opacity: 0 },
        }}
        transition={transition}
        className="overflow-hidden border-t border-border/60 bg-white md:hidden"
      >
        <div className="container flex flex-col gap-4 py-4">
          {NAV_LABELS.map((label) => (
            <span
              key={label}
              className="text-sm font-medium text-muted"
            >
              {label}
            </span>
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
