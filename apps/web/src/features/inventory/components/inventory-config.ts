import { inventorySchema } from '@stock/shared';
import type { ResourceConfig } from '@/components/data/resource-page';

const STATUS_LABELS = { DRAFT: 'Brouillon', COUNTING: 'Comptage', VALIDATED: 'Validé' } as const;

export const INVENTORY_CONFIG: ResourceConfig<typeof inventorySchema> = {
  title: 'Inventaires',
  path: '/inventories',
  itemSchema: inventorySchema,
  rowKey: (inventory) => inventory.id,
  emptyText: 'Aucun inventaire.',
  columns: [
    { header: 'Numéro', field: 'number', kind: 'code' },
    { header: 'Statut', field: 'status', labels: STATUS_LABELS },
    { header: 'Créé le', field: 'createdAt', kind: 'datetime' },
    { header: 'Validé le', field: 'validatedAt', kind: 'datetime' },
  ],
};
