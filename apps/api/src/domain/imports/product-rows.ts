import { createProductSchema, type CreateProduct } from '@stock/shared';
import { isFormulaLike } from './formula-check.js';

export interface ImportRowError {
  readonly row: number;
  readonly column: string;
  readonly message: string;
}

export interface ParsedProducts {
  readonly products: readonly CreateProduct[];
  readonly errors: readonly ImportRowError[];
}

export interface RowResult {
  readonly product: CreateProduct | null;
  readonly errors: readonly ImportRowError[];
}

export function cellsOf(header: readonly string[], row: readonly string[]): Record<string, string> {
  return Object.fromEntries(header.map((column, index) => [column, (row[index] ?? '').trim()]));
}

export function formulaErrors(cells: Record<string, string>, row: number): ImportRowError[] {
  return Object.entries(cells)
    .filter(([, value]) => isFormulaLike(value))
    .map(([column]) => ({
      row,
      column,
      message: 'Cellule commençant par un caractère de formule',
    }));
}

function candidateOf(cells: Record<string, string>, unitId: string) {
  return {
    sku: cells['sku'],
    name: cells['name'],
    barcode: cells['barcode'] ? cells['barcode'] : null,
    baseUnitId: unitId,
    minStock: cells['minStock'] ? cells['minStock'] : '0',
    vatRate: cells['vatRate'] ? cells['vatRate'] : '0',
  };
}

export function validateRow(
  cells: Record<string, string>,
  unitId: string | undefined,
  row: number,
): RowResult {
  if (unitId === undefined) {
    return { product: null, errors: [{ row, column: 'unit', message: 'Unité inconnue' }] };
  }
  const parsed = createProductSchema.safeParse(candidateOf(cells, unitId));
  if (parsed.success) return { product: parsed.data, errors: [] };
  const issues = parsed.error.issues;
  return {
    product: null,
    errors: issues.map((issue) => ({
      row,
      column: String(issue.path[0] ?? ''),
      message: issue.message,
    })),
  };
}
