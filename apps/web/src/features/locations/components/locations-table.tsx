import type { Location } from '@stock/shared';
import { DataTable, type Column } from '@/components/data-table';

const TYPE_LABELS = { ZONE: 'Zone', AISLE: 'Allée', BIN: 'Emplacement' } as const;

const COLUMNS: readonly Column<Location>[] = [
  { header: 'Code', cell: (location) => location.code, mono: true },
  { header: 'Nom', cell: (location) => location.name },
  { header: 'Type', cell: (location) => TYPE_LABELS[location.type] },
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
