import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import Loader from "@/components/ui/loader";
import { useAuth } from "@/context/useAuth";
import { authService } from "@/lib";
import { logger } from "@/lib/logger";

export default function RoleSetupRequired({ children }) {
  const { user, isAuthenticated } = useAuth();
  const [loading, setLoading] = useState(true);
  const [isComplete, setIsComplete] = useState(true);

  useEffect(() => {
    let isMounted = true;

    const checkRoleSetup = async () => {
      const role = String(user?.role || "").toUpperCase();

      if (!isAuthenticated || (role !== "AGENT" && role !== "FARMER")) {
        if (isMounted) {
          setIsComplete(true);
          setLoading(false);
        }
        return;
      }

      try {
        const status = await authService.getRoleSetupStatus();
        if (!isMounted) return;
        setIsComplete(Boolean(status?.roleSetupComplete));
      } catch (err) {
        // Do not block routes on transient API errors.
        logger.warn("Could not check role setup status:", err);
        if (isMounted) setIsComplete(true);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    checkRoleSetup();

    return () => {
      isMounted = false;
    };
  }, [isAuthenticated, user?.role]);

  if (loading) return <Loader />;

  if (!isComplete) {
    return <Navigate to="/complete-role-setup" replace />;
  }

  return children;
}
