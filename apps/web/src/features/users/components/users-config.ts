import { publicUserSchema, ROLE_LABELS } from '@stock/shared';
import type { ResourceConfig } from '@/components/data/resource-page';

export const USERS_CONFIG: ResourceConfig<typeof publicUserSchema> = {
  title: 'Utilisateurs',
  path: '/users',
  itemSchema: publicUserSchema,
  rowKey: (user) => user.id,
  emptyText: 'Aucun utilisateur.',
  columns: [
    { header: 'Nom', field: 'displayName' },
    { header: 'E-mail', field: 'email' },
    { header: 'Rôle', field: 'role', labels: ROLE_LABELS },
    { header: 'Actif', field: 'isActive' },
    { header: 'Dernière connexion', field: 'lastLoginAt', kind: 'datetime' },
  ],
};
