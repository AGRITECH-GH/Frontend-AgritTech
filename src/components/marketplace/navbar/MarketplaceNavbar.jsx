import { Link, useLocation } from "react-router-dom";
import { buttonClassName } from "@/components/ui/buttonClassName";
import VerificationBanner from "@/components/VerificationBanner";
import AccountMenu from "@/components/account/AccountMenu";
import logo from "@/assets/logo.svg";
import { useAuth } from "@/context/useAuth";
import { useCartCount } from "@/hooks/useCartCount";
import { getLoginPathFrom } from "@/lib/authRedirect";
import CartButton from "./CartButton";
import MarketplaceSearchForm from "./MarketplaceSearchForm";
import TrustStrip from "./TrustStrip";

/** The top bar on buyer-facing pages: search, cart and the account menu. */
export default function MarketplaceNavbar() {
  const location = useLocation();
  const { user } = useAuth();
  const cartCount = useCartCount(user);

  return (
    <header className="sticky top-0 z-50">
      <TrustStrip />

      <nav className="bg-[#1c3d1c] shadow-lg">
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:gap-4 sm:px-6 lg:px-8">
          <Link to="/marketplace" className="flex shrink-0 items-center gap-2" aria-label="FarmBridge marketplace">
            <img src={logo} alt="" className="h-7 w-7 brightness-0 invert" />
            <span className="hidden text-lg font-bold text-white sm:block">FarmBridge</span>
          </Link>

          <MarketplaceSearchForm />

          <div className="ml-auto flex shrink-0 items-center gap-1 sm:gap-2">
            <CartButton count={cartCount} />
            {user ? (
              <AccountMenu tone="dark" showDashboardLink />
            ) : (
              <Link
                to={getLoginPathFrom(location)}
                className={buttonClassName({ size: "sm", className: "bg-green-500 text-white hover:bg-green-600" })}
              >
                Log in
              </Link>
            )}
          </div>
        </div>
      </nav>
      <VerificationBanner />
    </header>
  );
}
