import { Navigate, useLocation } from "react-router";
import { useAuth } from "@/lib/authContext";
import { PageLoadingFallback } from "@/components/ui/LoadingSkeleton";

interface ProtectedRouteProps {
  children: React.ReactNode;
}

/**
 * Guards a route behind authentication.
 * - While the auth state is initializing (localStorage check), shows a loading indicator.
 * - If the user has no valid session, redirects to /auth/login and preserves the intended path.
 * - Otherwise renders children.
 */
export function ProtectedRoute({ children }: ProtectedRouteProps) {
  const { session, isInitializing } = useAuth();
  const location = useLocation();

  if (isInitializing) {
    return <PageLoadingFallback />;
  }

  if (!session) {
    return (
      <Navigate
        to="/auth/login"
        replace
        state={{ from: location.pathname }}
      />
    );
  }

  return <>{children}</>;
}
