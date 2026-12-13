import { useContext, useEffect, useRef } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "@/context/useAuth";
import { ToastContext } from "@/context/useToast";
import { getLoginPathFrom } from "@/lib/authRedirect";
import Loader from "@/components/ui/loader";
import { describeWrongRole, getHomePath } from "@/lib/roleHome";

const SET_PASSWORD_PATH = "/set-password";

/** Sends another role home, saying why. */
const WrongRole = ({ role, allowedRoles }) => {
  const toast = useContext(ToastContext);
  const told = useRef(false);

  useEffect(() => {
    if (told.current || !toast) return;
    told.current = true;
    toast.addToast({ type: "info", title: "Taken to your home page", message: describeWrongRole(allowedRoles) });
  }, [toast, allowedRoles]);

  return <Navigate to={getHomePath(role)} replace />;
};

export default function ProtectedRoute({ children, allowedRoles = [] }) {
  const { isAuthenticated, loading, user } = useAuth();
  const location = useLocation();

  if (loading) return <Loader />;
  // Signing in brings the user back here.
  if (!isAuthenticated) return <Navigate to={getLoginPathFrom(location)} replace />;

  if (user?.mustChangePassword && location.pathname !== SET_PASSWORD_PATH) {
    return <Navigate to={SET_PASSWORD_PATH} replace />;
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(user?.role)) {
    return <WrongRole role={user?.role} allowedRoles={allowedRoles} />;
  }

  return children;
}
