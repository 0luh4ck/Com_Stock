import { IMPORT_MAX_REPORTED_ERRORS, type CreateProduct } from '@stock/shared';
import { parseProductTable } from '../../domain/imports/parse-product-table.js';
import { DomainError } from '../../domain/shared/errors.js';
import type { TransactionContext } from '../../domain/shared/unit-of-work.js';

export async function validateImport(
  context: TransactionContext,
  table: readonly (readonly string[])[],
): Promise<readonly CreateProduct[]> {
  const unitIds = await context.productImports.unitIdsByCode();
  const { products, errors } = parseProductTable(table, unitIds);
  if (errors.length > 0) {
    const message = `Import refusé : ${errors.length} erreur(s)`;
    throw new DomainError('UNPROCESSABLE', message, errors.slice(0, IMPORT_MAX_REPORTED_ERRORS));
  }
  const existing = await context.productImports.existingSkus(products.map((p) => p.sku));
  if (existing.length > 0) {
    const details = existing.slice(0, IMPORT_MAX_REPORTED_ERRORS);
    throw new DomainError('CONFLICT', 'Des SKU existent déjà', details);
  }
  return products;
}
