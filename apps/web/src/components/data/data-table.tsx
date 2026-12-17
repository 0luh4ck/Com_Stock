import { formatCell, type CellOptions } from '@/lib/cell-format';
import { cn } from '@/lib/utils';

export interface Column<Row> extends CellOptions {
  readonly header: string;
  readonly field: keyof Row & string;
}

interface DataTableProps<Row> {
  readonly columns: readonly Column<Row>[];
  readonly rows: readonly Row[];
  readonly rowKey: (row: Row) => string;
  readonly emptyText: string;
}

function cellClass<Row>(column: Column<Row>): string {
  const numeric = column.kind === 'number' || column.kind === 'quantity';
  const mono = numeric || column.kind === 'code' || column.kind === 'datetime';
  return cn('px-3 py-2', numeric && 'text-right tabular-nums', mono && 'font-mono');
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
          {formatCell(row[column.field], column)}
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
