import { IMPORT_COLUMNS } from '@stock/shared';
import type { ImportRowError } from './product-rows.js';

const REQUIRED = ['sku', 'name', 'unit'] as const;

function isKnownColumn(cell: string): boolean {
  return IMPORT_COLUMNS.some((column) => column === cell);
}

export function headerErrors(header: readonly string[]): ImportRowError[] {
  const unknown = header.filter((cell) => !isKnownColumn(cell));
  const missing = REQUIRED.filter((column) => !header.includes(column));
  return [...unknown, ...missing].map((column) => ({
    row: 1,
    column,
    message: unknown.includes(column) ? 'Colonne inconnue' : 'Colonne obligatoire absente',
  }));
}
