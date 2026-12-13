import { Suspense } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import { SpeedInsights } from "@vercel/speed-insights/react";
import { Analytics } from "@vercel/analytics/react";
import { useAuth } from "@/context/useAuth";
import Loader from "@/components/ui/loader";
import SeoMeta from "@/components/SeoMeta";
import { seoForPath } from "@/lib/routeSeo";
import { ROUTES } from "@/routes/routeTable";
import GuardedPage from "@/routes/GuardedPage";

/** Every page of the app, once the session has been checked. */
export default function AppRoutes() {
  const { loading } = useAuth();
  const { pathname } = useLocation();

  if (loading) return <Loader />;

  return (
    <>
      <SeoMeta {...seoForPath(pathname, ROUTES)} />
      <div id="main-content" tabIndex={-1}>
        <Suspense fallback={<Loader />}>
          <Routes>
            {ROUTES.map(({ path, page, access }) => (
              <Route key={path} path={path} element={<GuardedPage page={page} access={access} />} />
            ))}
          </Routes>
        </Suspense>
      </div>
      <SpeedInsights />
      <Analytics />
    </>
  );
}
