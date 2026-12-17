import { formatDateTime, formatQuantity } from './format';

export type ColumnKind = 'text' | 'code' | 'number' | 'quantity' | 'datetime';

export interface CellOptions {
  readonly kind?: ColumnKind;
  readonly labels?: Readonly<Record<string, string>>;
}

function formatText(value: string, options: CellOptions): string {
  if (options.labels) return options.labels[value] ?? value;
  if (options.kind === 'datetime') return formatDateTime(value);
  return options.kind === 'quantity' ? formatQuantity(value) : value;
}

export function formatCell(value: unknown, options: CellOptions): string {
  if (typeof value === 'string') return formatText(value, options);
  if (typeof value === 'number') return String(value);
  if (typeof value === 'boolean') return value ? 'Oui' : 'Non';
  return Array.isArray(value) ? String(value.length) : '—';
}
