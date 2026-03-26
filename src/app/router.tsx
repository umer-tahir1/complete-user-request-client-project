import { useEffect, useState, lazy, Suspense } from "react";

const SiteApp = lazy(() => import("./App"));
const AdminApp = lazy(() => import("../admin/AdminApp"));

function isAdminPath(pathname: string) {
  return pathname.startsWith("/admin");
}

export function AppRouter() {
  const [pathname, setPathname] = useState(window.location.pathname);
  const [authChecked, setAuthChecked] = useState(false);
  const [isAuthorized, setIsAuthorized] = useState(false);

  useEffect(() => {
    const onPopState = () => setPathname(window.location.pathname);
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  useEffect(() => {
    let mounted = true;

    const check = async () => {
      try {
        const response = await fetch("/api/auth/session", { credentials: "include" });
        const data = await response.json();
        if (!mounted) return;
        setIsAuthorized(Boolean(data?.authenticated));
      } catch {
        if (!mounted) return;
        setIsAuthorized(false);
      } finally {
        if (mounted) setAuthChecked(true);
      }
    };

    void check();
    return () => {
      mounted = false;
    };
  }, [pathname]);

  if (!authChecked) return null;

  if (isAdminPath(pathname) && !isAuthorized) {
    window.history.replaceState({}, "", "/");
    return (
      <Suspense fallback={null}>
        <SiteApp />
      </Suspense>
    );
  }

  return (
    <Suspense fallback={null}>
      {isAdminPath(pathname) && isAuthorized ? <AdminApp /> : <SiteApp />}
    </Suspense>
  );
}
