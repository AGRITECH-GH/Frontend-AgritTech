import { useAuth } from "@/context/useAuth";
import { Navigate, useLocation } from "react-router-dom";
import { getLoginPathFrom } from "@/lib/authRedirect";
import Loader from "@/components/ui/loader";
import { getHomePath } from "@/lib/roleHome";

export default function ProtectedRoute({ children, allowedRoles = [] }) {
  const { isAuthenticated, loading, user } = useAuth();
  const location = useLocation();

  if (loading) return <Loader />;
  // Signing in brings the user back here.
  if (!isAuthenticated) return <Navigate to={getLoginPathFrom(location)} replace />;

  if (allowedRoles.length > 0) {
    const currentRole = user?.role;
    if (!currentRole || !allowedRoles.includes(currentRole)) {
      return <Navigate to={getHomePath(currentRole)} replace />;
    }
  }

  return children;
}
