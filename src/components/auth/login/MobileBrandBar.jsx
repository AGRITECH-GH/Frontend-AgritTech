import { Link } from "react-router-dom";
import logo from "@/assets/logo.svg";

/** The logo above the form, below the large breakpoint where the photo panel is hidden. */
export default function MobileBrandBar() {
  return (
    <header className="flex items-center px-4 pb-2 pt-5 sm:px-8 sm:pt-6 lg:hidden">
      <Link to="/" className="flex items-center gap-2">
        <img
          src={logo}
          alt="FarmBridge logo"
          className="h-6 w-6 shrink-0"
        />
        <span className="font-semibold text-gray-900 text-base">
          FarmBridge
        </span>
      </Link>
    </header>
  );
}
