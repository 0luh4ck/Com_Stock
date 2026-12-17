import { purchaseOrderSchema } from '@stock/shared';
import type { ResourceConfig } from '@/components/data/resource-page';

const STATUS_LABELS = {
  DRAFT: 'Brouillon',
  ORDERED: 'Commandé',
  PARTIAL: 'Partiellement reçu',
  RECEIVED: 'Reçu',
  CANCELLED: 'Annulé',
} as const;

export const PURCHASING_CONFIG: ResourceConfig<typeof purchaseOrderSchema> = {
  title: 'Achats',
  path: '/purchase-orders',
  itemSchema: purchaseOrderSchema,
  rowKey: (order) => order.id,
  emptyText: 'Aucun bon de commande.',
  columns: [
    { header: 'Numéro', field: 'number', kind: 'code' },
    { header: 'Statut', field: 'status', labels: STATUS_LABELS },
    { header: 'Devise', field: 'currencyCode', kind: 'code' },
    { header: 'Lignes', field: 'lines', kind: 'number' },
    { header: 'Créé le', field: 'createdAt', kind: 'datetime' },
  ],
};
