import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

export interface Column<Row> {
  readonly header: string;
  readonly cell: (row: Row) => ReactNode;
  readonly numeric?: boolean;
  readonly mono?: boolean;
}

interface DataTableProps<Row> {
  readonly columns: readonly Column<Row>[];
  readonly rows: readonly Row[];
  readonly rowKey: (row: Row) => string;
  readonly emptyText: string;
}

function cellClass<Row>(column: Column<Row>): string {
  const mono = column.mono === true || column.numeric === true;
  return cn('px-3 py-2', column.numeric && 'text-right', mono && 'font-mono');
}

function TableHead<Row>({ columns }: { readonly columns: readonly Column<Row>[] }) {
  return (
    <thead className="bg-muted text-muted-foreground text-left">
      <tr>
        {columns.map((column) => (
          <th key={column.header} className={cn(cellClass(column), 'font-medium')}>
            {column.header}
          </th>
        ))}
      </tr>
    </thead>
  );
}

function TableRow<Row>({
  columns,
  row,
}: {
  readonly columns: readonly Column<Row>[];
  readonly row: Row;
}) {
  return (
    <tr className="hover:bg-muted/50 border-t">
      {columns.map((column) => (
        <td key={column.header} className={cellClass(column)}>
          {column.cell(row)}
        </td>
      ))}
    </tr>
  );
}

export function DataTable<Row>({ columns, rows, rowKey, emptyText }: DataTableProps<Row>) {
  if (rows.length === 0) {
    return <p className="text-muted-foreground py-8 text-center text-sm">{emptyText}</p>;
  }
  return (
    <div className="overflow-x-auto rounded-lg border">
      <table className="w-full text-sm">
        <TableHead columns={columns} />
        <tbody>
          {rows.map((row) => (
            <TableRow key={rowKey(row)} columns={columns} row={row} />
          ))}
        </tbody>
      </table>
    </div>
  );
}
