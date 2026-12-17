import type { Product } from '@stock/shared';
import { DataTable, type Column } from '@/components/data-table';
import { formatQuantity } from '@/lib/format';

const COLUMNS: readonly Column<Product>[] = [
  { header: 'SKU', cell: (product) => product.sku, mono: true },
  { header: 'Désignation', cell: (product) => product.name },
  { header: 'Code-barres', cell: (product) => product.barcode ?? '—', mono: true },
  { header: 'Seuil', cell: (product) => formatQuantity(product.minStock), numeric: true },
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
