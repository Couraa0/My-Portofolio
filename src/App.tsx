import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryCache, QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import ErrorBoundary from "@/components/common/ErrorBoundary";
import NetworkDetector from "@/components/common/NetworkDetector";
import Layout from "@/components/layout/Layout";
import Index from "./pages/Index";
import { ThemeProvider } from "@/components/layout/theme-provider";

import { lazy, Suspense, useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import { initGA, trackPageView } from "@/lib/ga";
import { logActivity } from "@/lib/logger";
import { ADMIN_PATH } from "./lib/supabase";
import { initGlobalErrorMonitoring } from "@/lib/alerts";
import { useMaintenance } from "@/hooks/useMaintenance";
import WelcomeScreen from "@/components/common/WelcomeScreen";
import StudioThemeTransition from "@/components/common/StudioThemeTransition";
import {
  PortfolioPageSkeleton,
  BioPageSkeleton,
  AdminPageSkeleton,
  AdminLoginSkeleton,
} from "@/components/skeletons/PageSkeletons";

// Lazy-loaded public & system pages
const NotFound = lazy(() => import("@/pages/system/NotFound"));
const AboutPage = lazy(() => import("./pages/AboutPage"));
const ExperiencePage = lazy(() => import("./pages/ExperiencePage"));
const ProjectsPage = lazy(() => import("./pages/ProjectsPage"));
const ContactPage = lazy(() => import("./pages/ContactPage"));
const AchievementPage = lazy(() => import("./pages/AchievementPage"));
const BioPage = lazy(() => import("./pages/BioPage"));
const MaintenancePage = lazy(() => import("@/pages/system/MaintenancePage"));

const isBioSubdomain =
  typeof window !== "undefined" &&
  window.location.hostname.toLowerCase().startsWith("bio.");

// Lazy-loaded admin pages
const AdminLogin = lazy(() => import("./pages/admin/AdminLogin"));
const AdminLayout = lazy(() => import("./pages/admin/AdminLayout"));
const AdminGuard = lazy(() => import("./pages/admin/AdminGuard"));
const AdminDashboard = lazy(() => import("./pages/admin/AdminDashboard"));
const AdminPerformance = lazy(() => import("./pages/admin/AdminPerformance"));
const AdminAnalytics = lazy(() => import("./pages/admin/AdminAnalytics"));
const AdminFinanceReport = lazy(() => import("./pages/admin/AdminFinanceReport"));
const AdminLogs = lazy(() => import("./pages/admin/AdminLogs"));
const AdminProjects = lazy(() => import("./pages/admin/AdminProjects"));
const AdminAchievements = lazy(() => import("./pages/admin/AdminAchievements"));
const AdminExperience = lazy(() => import("./pages/admin/AdminExperience"));
const AdminCompetitions = lazy(() => import("./pages/admin/AdminCompetitions"));
const AdminEducation = lazy(() => import("./pages/admin/AdminEducation"));
const AdminGuestbook = lazy(() => import("./pages/admin/AdminGuestbook"));
const AdminMessages = lazy(() => import("./pages/admin/AdminMessages"));
const AdminCategories = lazy(() => import("./pages/admin/AdminCategories"));
const AdminCV = lazy(() => import("./pages/admin/AdminCV"));
const AdminSocialFeed = lazy(() => import("./pages/admin/AdminSocialFeed"));
const AdminMaintenance = lazy(() => import("./pages/admin/AdminMaintenance"));

// Route-aware Skeleton loader for route transitions & initial maintenance check
const PageLoader = () => {
  const location = useLocation();
  const path = location.pathname || "/";
  if (isBioSubdomain || path.startsWith("/bio")) {
    return <BioPageSkeleton />;
  }
  if (path === `/${ADMIN_PATH}` || path === `/${ADMIN_PATH}/`) {
    return <AdminLoginSkeleton />;
  }
  if (path.startsWith(`/${ADMIN_PATH}`)) {
    return <AdminPageSkeleton />;
  }
  return <PortfolioPageSkeleton pathname={path} />;
};

const queryClient = new QueryClient({
  queryCache: new QueryCache({
    onError: (error, query) => {
      if (import.meta.env.DEV) {
        console.warn(`[Query:${String(query.queryKey?.[0] || 'unknown')}]`, error);
      }
    },
  }),
});

// PageTracker component to capture route pageviews & activity log
const PageTracker = ({ children }: { children: React.ReactNode }) => {
  const location = useLocation();

  useEffect(() => {
    initGA();
    initGlobalErrorMonitoring();
  }, []);

  useEffect(() => {
    const pathname = location.pathname;
    trackPageView(pathname);

    // Defer non-critical visitor activity logging & RUM capture until after route paint
    if (!pathname.startsWith(`/${ADMIN_PATH}`)) {
      const idleTimer = window.setTimeout(() => {
        void logActivity({
          category: 'VISITOR',
          level: 'INFO',
          action: `Navigasi ke ${pathname}`,
          page_url: pathname,
        });
        void import("@/lib/performanceMonitor")
          .then((m) => m.schedulePublicWebVitalsCapture(pathname))
          .catch(() => {});
      }, 1500);

      return () => window.clearTimeout(idleTimer);
    }
  }, [location.pathname]);

  return <>{children}</>;
};

// Tracks once per SPA boot lifecycle so initial open/hard-refresh shows the Welcome Screen,
// while internal route navigations (Home <-> Projects <-> About) stay instant.
let hasShownBootWelcome = false;

const PUBLIC_PORTFOLIO_PATHS = new Set([
  "/",
  "/about",
  "/experience",
  "/projects",
  "/achievements",
  "/contact",
]);

function shouldShowBootWelcome(pathname: string): boolean {
  if (hasShownBootWelcome || isBioSubdomain) return false;
  const clean = pathname.replace(/\/+$/, "") || "/";
  return PUBLIC_PORTFOLIO_PATHS.has(clean);
}

// Gatekeeper enforcing initial Welcome Screen + maintenance mode on public routes while keeping Admin accessible
const MaintenanceGate = ({ children }: { children: React.ReactNode }) => {
  const location = useLocation();
  const { settings, loading, refresh } = useMaintenance();
  const [showWelcome, setShowWelcome] = useState<boolean>(() =>
    shouldShowBootWelcome(location.pathname)
  );
  // Defer mounting heavy <Routes> (videos, carousels, chatbot) until the 1.85s calligraphy stroke finishes
  const [allowUnderlyingMount, setAllowUnderlyingMount] = useState<boolean>(
    () => !shouldShowBootWelcome(location.pathname)
  );

  const handleWelcomeComplete = () => {
    hasShownBootWelcome = true;
    setAllowUnderlyingMount(true);
    setShowWelcome(false);
  };

  const isAdminRoute = !isBioSubdomain && location.pathname.startsWith(`/${ADMIN_PATH}`);
  const isBioRoute = isBioSubdomain || location.pathname.startsWith("/bio");

  if (isAdminRoute) {
    return <Suspense fallback={<PageLoader />}>{children}</Suspense>;
  }

  const isMaintenanceBlocked =
    !loading && settings.is_enabled && (!isBioRoute || settings.apply_to_bio);

  return (
    <>
      <AnimatePresence>
        {showWelcome && !isMaintenanceBlocked && (
          <WelcomeScreen
            key="portfolio-welcome-screen"
            bootLoading={loading}
            onStrokeComplete={() => setAllowUnderlyingMount(true)}
            onComplete={handleWelcomeComplete}
          />
        )}
      </AnimatePresence>

      {(!showWelcome || allowUnderlyingMount || isMaintenanceBlocked) && (
        <Suspense fallback={showWelcome ? null : <PageLoader />}>
          {loading ? (
            showWelcome ? (
              children
            ) : (
              <PageLoader />
            )
          ) : isMaintenanceBlocked ? (
            <MaintenancePage settings={settings} onRefresh={refresh} />
          ) : (
            children
          )}
        </Suspense>
      )}
    </>
  );
};

const App = () => (
  <ThemeProvider defaultTheme="light" storageKey="vite-ui-theme">
    <ErrorBoundary>
      <NetworkDetector>
        <QueryClientProvider client={queryClient}>
          <TooltipProvider>
            <Toaster />
            <Sonner />
            <StudioThemeTransition />
            <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
              <PageTracker>
                <MaintenanceGate>
                  <Routes>
                      {isBioSubdomain ? (
                        <>
                          <Route path="/" element={<BioPage isSubdomain />} />
                          <Route path="/bio" element={<BioPage isSubdomain />} />
                          <Route path="*" element={<BioPage isSubdomain />} />
                        </>
                      ) : (
                        <>
                          <Route element={<Layout />}>
                            <Route path="/" element={<Index />} />
                            <Route path="/about" element={<AboutPage />} />
                            <Route path="/experience" element={<ExperiencePage />} />
                            <Route path="/projects" element={<ProjectsPage />} />
                            <Route path="/achievements" element={<AchievementPage />} />
                            <Route path="/contact" element={<ContactPage />} />
                          </Route>

                          {/* Dedicated Linktree / Bio Hub */}
                          <Route path="/bio" element={<BioPage />} />

                          {/* Admin Routes */}
                          <Route path={`/${ADMIN_PATH}`} element={<AdminLogin />} />
                          <Route
                            path={`/${ADMIN_PATH}`}
                            element={
                              <AdminGuard>
                                <AdminLayout />
                              </AdminGuard>
                            }
                          >
                            <Route path="dashboard" element={<AdminDashboard />} />
                            <Route path="performance" element={<AdminPerformance />} />
                            <Route path="analytics" element={<AdminAnalytics />} />
                            <Route path="finance" element={<AdminFinanceReport />} />
                            <Route path="logs" element={<AdminLogs />} />
                            <Route path="maintenance" element={<AdminMaintenance />} />
                            <Route path="categories" element={<AdminCategories />} />
                            <Route path="projects" element={<AdminProjects />} />
                            <Route path="achievements" element={<AdminAchievements />} />
                            <Route path="experience" element={<AdminExperience />} />
                            <Route path="competitions" element={<AdminCompetitions />} />
                            <Route path="education" element={<AdminEducation />} />
                            <Route path="guestbook" element={<AdminGuestbook />} />
                            <Route path="messages" element={<AdminMessages />} />
                            <Route path="cv" element={<AdminCV />} />
                            <Route path="social-feed" element={<AdminSocialFeed />} />
                          </Route>

                          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
                          <Route path="*" element={<NotFound />} />
                        </>
                      )}
                    </Routes>
                </MaintenanceGate>
              </PageTracker>
            </BrowserRouter>
          </TooltipProvider>
        </QueryClientProvider>
      </NetworkDetector>
    </ErrorBoundary>
  </ThemeProvider>
);

export default App;
