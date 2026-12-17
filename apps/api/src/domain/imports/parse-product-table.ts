import type { CreateProduct } from '@stock/shared';
import { headerErrors } from './header-rules.js';
import {
  cellsOf,
  formulaErrors,
  validateRow,
  type ImportRowError,
  type ParsedProducts,
} from './product-rows.js';

function duplicateErrors(sku: string, row: number, seen: Set<string>): ImportRowError[] {
  const key = sku.toLowerCase();
  if (!seen.has(key)) {
    seen.add(key);
    return [];
  }
  return [{ row, column: 'sku', message: 'SKU en double dans le fichier' }];
}

export function parseProductTable(
  table: readonly (readonly string[])[],
  unitIds: ReadonlyMap<string, string>,
): ParsedProducts {
  const header = (table[0] ?? []).map((cell) => cell.trim());
  const errors: ImportRowError[] = headerErrors(header);
  errors.push(...formulaErrors(cellsOf(header, header), 1));
  if (errors.length > 0) return { products: [], errors };
  const products: CreateProduct[] = [];
  const seen = new Set<string>();
  table.slice(1).forEach((line, index) => {
    const row = index + 2;
    const cells = cellsOf(header, line);
    const result = validateRow(cells, unitIds.get((cells['unit'] ?? '').toUpperCase()), row);
    errors.push(...formulaErrors(cells, row), ...result.errors);
    errors.push(...duplicateErrors(cells['sku'] ?? '', row, seen));
    if (result.product) products.push(result.product);
  });
  return { products, errors };
}
