import type { Location } from '@stock/shared';
import { DataTable, type Column } from '@/components/data/data-table';

const TYPE_LABELS = { ZONE: 'Zone', AISLE: 'Allée', BIN: 'Emplacement' } as const;

const COLUMNS: readonly Column<Location>[] = [
  { header: 'Code', field: 'code', kind: 'code' },
  { header: 'Nom', field: 'name' },
  { header: 'Type', field: 'type', labels: TYPE_LABELS },
];

export function LocationsTable({ items }: { readonly items: readonly Location[] }) {
  return (
    <DataTable
      columns={COLUMNS}
      rows={items}
      rowKey={(location) => location.id}
      emptyText="Aucun emplacement."
    />
  );
}
