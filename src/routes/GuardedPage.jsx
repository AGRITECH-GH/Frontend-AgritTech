import { useLocation } from "react-router-dom";
import ProtectedRoute from "@/components/ProtectedRoute";
import RoleSetupRequired from "@/components/RoleSetupRequired";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { PUBLIC, SIGNED_IN } from "@/routes/routeTable";

const Guarded = ({ access, children }) => {
  if (access === PUBLIC) return children;
  if (access === SIGNED_IN) return <ProtectedRoute>{children}</ProtectedRoute>;
  return (
    <ProtectedRoute allowedRoles={access.roles}>
      {access.setup ? <RoleSetupRequired>{children}</RoleSetupRequired> : children}
    </ProtectedRoute>
  );
};

/**
 * A page behind the checks its route asks for. Its error boundary clears
 * when the address changes, so one page's crash doesn't follow the user.
 */
export default function GuardedPage({ page: Page, access }) {
  const { pathname } = useLocation();
  return (
    <ErrorBoundary resetKey={pathname}>
      <Guarded access={access}>
        <Page />
      </Guarded>
    </ErrorBoundary>
  );
}
