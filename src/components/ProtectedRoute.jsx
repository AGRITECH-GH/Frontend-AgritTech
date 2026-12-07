import { useAuth } from "@/context/useAuth";
import { Navigate } from "react-router-dom";
import Loader from "@/components/ui/loader";
import { getHomePath } from "@/lib/roleHome";

export default function ProtectedRoute({ children, allowedRoles = [] }) {
  const { isAuthenticated, loading, user } = useAuth();

  if (loading) return <Loader />;
  if (!isAuthenticated) {

    return <Navigate to="/login" replace />;
  }

  if (allowedRoles.length > 0) {
    const currentRole = user?.role;
    if (!currentRole || !allowedRoles.includes(currentRole)) {
      return <Navigate to={getHomePath(currentRole)} replace />;
    }
  }

  return children;
}
