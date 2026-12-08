import { Navigate, useLocation } from "react-router-dom";

/** "/" opens the marketplace, keeping any query (older links searched from "/"). */
export default function HomeRedirect() {
  const { search, hash } = useLocation();
  return <Navigate to={{ pathname: "/marketplace", search, hash }} replace />;
}
