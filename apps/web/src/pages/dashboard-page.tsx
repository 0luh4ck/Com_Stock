import { ROLE_LABELS } from '@stock/shared';
import { useSession } from '@/features/auth/hooks/session-context';

export function DashboardPage() {
  const { user } = useSession();
  return (
    <>
      <h1 className="text-2xl">Tableau de bord</h1>
      <p className="text-muted-foreground mt-1">
        Connecté en tant que {user?.displayName}, {user ? ROLE_LABELS[user.role] : ''}.
      </p>
    </>
  );
}
