import { Link, useLocation, useNavigate } from "react-router-dom";
import { X } from "lucide-react";
import logo from "@/assets/logo.svg";
import { useAuth } from "@/context/useAuth";
import { getHomePath } from "@/lib/roleHome";

// React Router gives the first page of a visit this key: there is no
// earlier page in the app to go back to.
const FIRST_PAGE_KEY = "default";

const ProfileTopBar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();

  const close = () => {
    if (location.key === FIRST_PAGE_KEY) {
      navigate(getHomePath(user?.role), { replace: true });
      return;
    }
    navigate(-1);
  };

  return (
    <nav className="sticky top-0 z-50 border-b border-border bg-white">
      <div className="container flex h-12 items-center justify-between md:h-14">
        <Link to="/" className="flex items-center gap-1.5 text-base font-semibold text-foreground">
          <img src={logo} alt="FarmBridge logo" className="h-6 w-6 shrink-0" />
          <span>FarmBridge</span>
        </Link>
        <button
          type="button"
          onClick={close}
          aria-label="Go back"
          className="rounded-full bg-gray-200 px-5 py-2 text-sm font-bold text-gray-900 transition-colors hover:bg-gray-300"
        >
          <X size={18} />
        </button>
      </div>
    </nav>
  );
};

export default ProfileTopBar;
