import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useSession } from '@/features/auth/hooks/session-context';

export function ProtectedRoute() {
  const { status } = useSession();
  const location = useLocation();
  if (status === 'loading') {
    return (
      <div
        role="status"
        aria-live="polite"
        className="text-muted-foreground grid min-h-screen place-items-center"
      >
        Chargement…
      </div>
    );
  }
  if (status === 'anonymous')
    return <Navigate to="/connexion" replace state={{ from: location.pathname }} />;
  return <Outlet />;
}
