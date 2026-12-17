import type { Permission } from '@stock/shared';
import { hasPermission } from '@stock/shared';
import { Outlet } from 'react-router-dom';
import { useSession } from '@/features/auth/hooks/session-context';
import { NotFoundPage } from '@/pages/not-found-page';

export function RequirePermission({ permission }: { readonly permission: Permission }) {
  const { user } = useSession();
  return user && hasPermission(user.role, permission) ? <Outlet /> : <NotFoundPage />;
}
