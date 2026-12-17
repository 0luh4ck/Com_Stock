import { partySchema } from '@stock/shared';
import type { ResourceConfig } from '@/components/data/resource-page';
import { PARTY_ACTIONS } from '@/features/actions/specs/admin-actions';

const TYPE_LABELS = { SUPPLIER: 'Fournisseur', CUSTOMER: 'Client' } as const;

export const PARTIES_CONFIG: ResourceConfig<typeof partySchema> = {
  title: 'Tiers',
  path: '/parties',
  itemSchema: partySchema,
  rowKey: (party) => party.id,
  actions: PARTY_ACTIONS,
  emptyText: 'Aucun tiers.',
  searchLabel: 'Rechercher par code ou nom',
  columns: [
    { header: 'Code', field: 'code', kind: 'code' },
    { header: 'Nom', field: 'name' },
    { header: 'Type', field: 'type', labels: TYPE_LABELS },
    { header: 'E-mail', field: 'email' },
  ],
};
