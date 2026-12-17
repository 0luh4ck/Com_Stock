import { auditLogSchema } from '@stock/shared';
import type { ResourceConfig } from '@/components/data/resource-page';

export const AUDIT_CONFIG: ResourceConfig<typeof auditLogSchema> = {
  title: 'Journal d’audit',
  path: '/audit-logs',
  itemSchema: auditLogSchema,
  rowKey: (log) => log.id,
  emptyText: 'Aucune entrée.',
  columns: [
    { header: 'Date', field: 'occurredAt', kind: 'datetime' },
    { header: 'Action', field: 'action', kind: 'code' },
    { header: 'Entité', field: 'entityType' },
    { header: 'Adresse IP', field: 'ipAddress', kind: 'code' },
  ],
};
