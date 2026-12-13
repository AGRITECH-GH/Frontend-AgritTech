import { Suspense } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import { SpeedInsights } from "@vercel/speed-insights/react";
import { Analytics } from "@vercel/analytics/react";
import { useAuth } from "@/context/useAuth";
import Loader from "@/components/ui/loader";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import HomeRedirect from "@/components/HomeRedirect";
import SeoMeta from "@/components/SeoMeta";
import { seoForPath } from "@/lib/routeSeo";
import { ROUTES } from "@/routes/routeTable";
import GuardedPage from "@/routes/GuardedPage";

const AppSeo = () => <SeoMeta {...seoForPath(useLocation().pathname)} />;

/** Every page of the app, once the session has been checked. */
export default function AppRoutes() {
  const { loading } = useAuth();

  if (loading) return <Loader />;

  return (
    <>
      <AppSeo />
      <div id="main-content" tabIndex={-1}>
        <Suspense fallback={<Loader />}>
          <ErrorBoundary>
            <Routes>
              <Route path="/" element={<HomeRedirect />} />
              {ROUTES.map(({ path, page, access }) => (
                <Route key={path} path={path} element={<GuardedPage page={page} access={access} />} />
              ))}
            </Routes>
          </ErrorBoundary>
          <SpeedInsights />
          <Analytics />
        </Suspense>
      </div>
    </>
  );
}
