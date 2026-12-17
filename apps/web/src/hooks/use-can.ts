import { hasPermission, type Permission } from '@stock/shared';
import { useSession } from '@/features/auth/hooks/session-context';

export function useCan(permission: Permission): boolean {
  const { user } = useSession();
  return user !== null && hasPermission(user.role, permission);
}
