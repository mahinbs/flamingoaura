import ScrollToTop from "./app/elements/scroll-to-top";
import RootLayout from "./layouts/root-layout";
import Loader from "./app/elements/loader";
import { Suspense, lazy, useState } from "react";
import { useLocation } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { DesignModeProvider } from "./context/DesignModeContext";
import { ServiceQueryProvider } from "./context/ServiceQueryContext";
import { IntroProvider } from "./app/components/intro/FlamingoauraIntro";
import ServiceQueryModal from "./app/components/services/ServiceQueryModal";
import { AdminAuthProvider } from "./modules/careers/context/AdminAuthContext";

const RootLandingLayout = lazy(() => import("./layouts/LandingLayout"));
const AdminRoutes = lazy(() => import("./modules/careers/routes/AdminRoutes"));

function App() {
  const [isLoading, setLoading] = useState(false);
  const { pathname } = useLocation();
  const isAdminRoute = pathname.startsWith("/admin");

  return (
    <DesignModeProvider initialMode="redesigned">
      <AdminAuthProvider>
        <IntroProvider disabled={isAdminRoute}>
          <ServiceQueryProvider>
            <Suspense fallback={<Loader />}>
              {isLoading && <Loader />}
              <ScrollToTop />
              <Toaster position="top-center" />
              <ServiceQueryModal />
              {isAdminRoute ? (
                <AdminRoutes />
              ) : pathname.includes("web-development") ||
                pathname.includes("app-development") ? (
                <RootLandingLayout setLoading={setLoading} />
              ) : (
                <RootLayout setLoading={setLoading} />
              )}
            </Suspense>
          </ServiceQueryProvider>
        </IntroProvider>
      </AdminAuthProvider>
    </DesignModeProvider>
  );
}

export default App;
