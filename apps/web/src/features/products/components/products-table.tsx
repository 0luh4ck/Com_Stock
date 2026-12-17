import type { Product } from '@stock/shared';
import { DataTable, type Column } from '@/components/data/data-table';

const COLUMNS: readonly Column<Product>[] = [
  { header: 'SKU', field: 'sku', kind: 'code' },
  { header: 'Désignation', field: 'name' },
  { header: 'Code-barres', field: 'barcode', kind: 'code' },
  { header: 'Seuil', field: 'minStock', kind: 'quantity' },
];

export function ProductsTable({ items }: { readonly items: readonly Product[] }) {
  return (
    <DataTable
      columns={COLUMNS}
      rows={items}
      rowKey={(product) => product.id}
      emptyText="Aucun produit trouvé."
    />
  );
}
