import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { ThemeToggle } from '@/components/theme-toggle';
import { LoginForm } from '@/features/auth/components/login-form';
import { useSession } from '@/features/auth/hooks/session-context';
import { redirectTarget } from './redirect-target';

export function LoginPage() {
  const { status } = useSession();
  const navigate = useNavigate();
  const destination = redirectTarget(useLocation().state);
  if (status === 'authenticated') return <Navigate to={destination} replace />;
  return (
    <main className="grid min-h-screen place-items-center px-4">
      <div className="absolute top-4 right-4">
        <ThemeToggle />
      </div>
      <section className="bg-card w-full max-w-sm rounded-xl border p-8 shadow-xs">
        <h1 className="text-2xl">Gestion de stock</h1>
        <p className="text-muted-foreground mt-1 mb-8">
          Connectez-vous pour accéder à votre espace.
        </p>
        <LoginForm onSuccess={() => void navigate(destination, { replace: true })} />
      </section>
    </main>
  );
}
