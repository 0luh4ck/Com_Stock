import type { LabelSubject, ValuationLine } from '../../../domain/documents/document-model.js';
import type { DatabaseClient } from '../database-client.js';

export async function readValuationLines(db: DatabaseClient): Promise<readonly ValuationLine[]> {
  const rows = await db.productValuation.findMany({
    where: { totalQuantity: { gt: 0 } },
    orderBy: { product: { sku: 'asc' } },
    select: {
      totalQuantity: true,
      totalValue: true,
      product: { select: { sku: true, name: true } },
    },
  });
  return rows.map((row) => ({
    sku: row.product.sku,
    name: row.product.name,
    quantity: row.totalQuantity.toString(),
    value: row.totalValue.toString(),
  }));
}

export async function readProductLabel(
  db: DatabaseClient,
  id: string,
): Promise<LabelSubject | null> {
  const product = await db.product.findFirst({
    where: { id, deletedAt: null },
    select: { sku: true, name: true },
  });
  return product ? { text: product.sku, caption: product.name } : null;
}

export async function readLocationLabel(
  db: DatabaseClient,
  id: string,
): Promise<LabelSubject | null> {
  const location = await db.location.findFirst({
    where: { id, deletedAt: null },
    select: { code: true, name: true, warehouse: { select: { code: true } } },
  });
  if (!location) return null;
  return { text: `${location.warehouse.code}-${location.code}`, caption: location.name };
}
