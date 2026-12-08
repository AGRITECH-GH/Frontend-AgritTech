import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { LogOut } from "lucide-react";
import logo from "@/assets/logo.svg";

/** The FarmBridge mark, who is signed in, and a way to sign out. */
const SetupHeader = ({ name, onSignOut }) => {
  const navigate = useNavigate();
  const [signingOut, setSigningOut] = useState(false);

  const signOut = async () => {
    setSigningOut(true);
    await onSignOut();
    navigate("/login", { replace: true });
  };

  return (
    <header className="border-b border-border/60 bg-white">
      <div className="mx-auto flex max-w-xl items-center justify-between gap-3 px-4 py-3">
        <span className="flex items-center gap-2 text-sm font-semibold text-foreground">
          <img src={logo} alt="" className="h-6 w-6" />
          FarmBridge
        </span>
        <div className="flex min-w-0 items-center gap-3 text-sm">
          {name && <span className="hidden truncate text-muted sm:inline">Signed in as {name}</span>}
          <button
            type="button"
            onClick={signOut}
            disabled={signingOut}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2 py-1 font-medium text-foreground transition-colors hover:bg-gray-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:opacity-60"
          >
            <LogOut aria-hidden="true" className="h-4 w-4" />
            {signingOut ? "Signing out…" : "Sign out"}
          </button>
        </div>
      </div>
    </header>
  );
};

export default SetupHeader;
