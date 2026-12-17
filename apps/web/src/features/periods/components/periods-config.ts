import { periodSchema } from '@stock/shared';
import type { ResourceConfig } from '@/components/data/resource-page';

const STATUS_LABELS = { OPEN: 'Ouverte', CLOSED: 'Clôturée' } as const;

export const PERIODS_CONFIG: ResourceConfig<typeof periodSchema> = {
  title: 'Périodes',
  path: '/periods',
  itemSchema: periodSchema,
  rowKey: (period) => `${period.year}-${period.month}`,
  emptyText: 'Aucune période clôturée.',
  columns: [
    { header: 'Année', field: 'year', kind: 'number' },
    { header: 'Mois', field: 'month', kind: 'number' },
    { header: 'Statut', field: 'status', labels: STATUS_LABELS },
    { header: 'Clôturée le', field: 'closedAt', kind: 'datetime' },
  ],
};
