import { publicUserSchema, ROLE_LABELS } from '@stock/shared';
import type { ResourceConfig } from '@/components/data/resource-page';
import { USER_ACTIONS } from '@/features/actions/specs/admin-actions';

export const USERS_CONFIG: ResourceConfig<typeof publicUserSchema> = {
  title: 'Utilisateurs',
  path: '/users',
  itemSchema: publicUserSchema,
  rowKey: (user) => user.id,
  actions: USER_ACTIONS,
  emptyText: 'Aucun utilisateur.',
  columns: [
    { header: 'Nom', field: 'displayName' },
    { header: 'E-mail', field: 'email' },
    { header: 'Rôle', field: 'role', labels: ROLE_LABELS },
    { header: 'Actif', field: 'isActive' },
    { header: 'Dernière connexion', field: 'lastLoginAt', kind: 'datetime' },
  ],
};
