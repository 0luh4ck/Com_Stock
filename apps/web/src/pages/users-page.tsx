import { ResourcePage } from '@/components/data/resource-page';
import { USERS_CONFIG } from '@/features/users/components/users-config';

export function UsersPage() {
  return <ResourcePage config={USERS_CONFIG} />;
}
